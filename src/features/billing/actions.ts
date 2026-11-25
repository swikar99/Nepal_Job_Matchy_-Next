"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { isRecord, readErrors } from "@/lib/api/errors";
import { apiGetPrivate, apiSend } from "@/lib/api/server";
import { getToken } from "@/lib/auth/session";
import { rows, str } from "@/features/profile/queries";
import { getPlans } from "./queries";
import type { FonepayPayment, PaymentResult, PaymentStatus } from "./payment-types";

const UNREACHABLE = "We couldn't reach the payment service. Try again in a minute.";
const NOT_CHECKED = "We couldn't check your payment just now. Try again in a minute.";
const BUSY = "The payment service is busy. Wait a moment, then try again.";
const SIGNED_OUT: PaymentResult = { ok: false, expired: true, message: "Your session has ended. Log in again." };
/** An older code is checked before it's shown again. */
const FRESH_MS = 10 * 60_000;

const idOf = (value: unknown) => (Number.isSafeInteger(value) && Number(value) > 0 ? Number(value) : null);

class Failed extends Error {
  constructor(readonly result: PaymentResult) {
    super("payment");
  }
}
const stop = (message: string, more: { wait?: number; expired?: boolean } = {}): never => {
  throw new Failed({ ok: false, message, ...more });
};

/** Turns an API refusal into something the employer can act on. */
function refuse(status: number, data: unknown, fallback: string): never {
  if (status === 401) throw new Failed(SIGNED_OUT);
  const body = isRecord(data) ? data : {};
  if (status === 429) return stop(BUSY, { wait: Math.min(300, Math.max(5, Number(body.retry_after) || 60)) });
  if (status === 503) return stop("Fonepay isn't available right now. Message us and we'll set up your plan.");
  if (status >= 500) return stop(fallback);
  const { message } = readErrors(status, data, fallback, {});
  return stop(message ?? fallback);
}

async function post(path: string, body: Record<string, unknown>, token: string, fallback: string) {
  const { status, data } = await apiSend(path, body, { token, timeout: 60_000 });
  return status < 400 && isRecord(data) ? data : refuse(status, data, fallback);
}

const STATUS: Record<string, PaymentStatus> = { success: "paid", failed: "failed", expired: "failed" };

function toPayment(r: Record<string, unknown>): FonepayPayment {
  return {
    reference: str(r.reference_label),
    amount: Number(r.amount) || 0,
    qr: str(r.qr_message),
    status: STATUS[str(r.status).toLowerCase()] ?? "unpaid",
    startedAt: str(r.created_at) || null,
  };
}

const isReference = (value: unknown): value is string => typeof value === "string" && /^[\w-]{4,40}$/.test(value);

const check = async (reference: string, token: string) => toPayment(await post(`/api/payments/fonepay/status/${reference}/`, {}, token, NOT_CHECKED));
const begin = async (subscription: number, token: string) => toPayment(await post("/api/payments/fonepay/initiate/", { subscription_id: subscription }, token, UNREACHABLE));

/** An unpaid order for this exact plan, so retrying doesn't leave a trail of them. */
async function findUnpaid(plan: number, tier: number, token: string): Promise<number | null> {
  const { status, data } = await apiGetPrivate("/api/subscriptions/?page_size=100", token);
  if (status >= 400) refuse(status, data, UNREACHABLE);
  const list = rows(isRecord(data) && Array.isArray(data.subscriptions) ? data.subscriptions : data);
  const match = list.find((r) =>
    Number(r.package) === plan && Number(r.pricing_tier) === tier && Number(r.quantity ?? 1) === 1 &&
    r.is_active === false && r.is_approved === false && !r.is_closed && !r.activated_at);
  return match ? idOf(match.id) : null;
}

async function createOrder(plan: number, tier: number, token: string): Promise<number> {
  // The API fills in the employer from the session.
  const data = await post("/api/subscriptions/", { package: plan, pricing_tier: tier, quantity: 1 }, token, UNREACHABLE);
  return idOf(Number(data.id)) ?? stop(UNREACHABLE);
}

async function guarded(run: (token: string) => Promise<FonepayPayment>, fallback: string): Promise<PaymentResult> {
  const token = await getToken();
  if (!token) return SIGNED_OUT;
  try {
    return { ok: true, payment: await run(token) };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof Failed) return error.result;
    console.error("fonepay request failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, message: fallback };
  }
}

/** Gets a Fonepay QR code for a plan. The amount always comes from the API, never from the browser. */
export async function startFonepay(planId: number, tierId: number): Promise<PaymentResult> {
  const plan = (await getPlans())?.find((p) => p.id === idOf(planId));
  const tier = plan?.tiers.find((t) => t.id === idOf(tierId));
  if (!plan || !tier || tier.price <= 0) return { ok: false, message: "That plan isn't available. Choose another one." };

  return guarded(async (token) => {
    const waiting = await findUnpaid(plan.id, tier.id, token);
    const order = waiting ?? (await createOrder(plan.id, tier.id, token));
    let payment = await begin(order, token);

    // The API hands back an unfinished payment when there is one. It may have been paid, or have run out, since.
    const old = payment.startedAt !== null && Date.now() - Date.parse(payment.startedAt) > FRESH_MS;
    if (payment.status === "unpaid" && payment.reference && (!payment.qr || old)) {
      const now = await check(payment.reference, token);
      if (now.status === "paid") return now;
      if (now.status === "failed") payment = await begin(order, token);
      // Nobody can have paid a code that was never made, so a new order is safe.
      else if (!payment.qr) payment = await begin(await createOrder(plan.id, tier.id, token), token);
    }
    if (payment.status !== "paid" && (!payment.qr || !isReference(payment.reference))) stop(UNREACHABLE);
    return payment;
  }, UNREACHABLE);
}

/** Asks Fonepay, through the API, whether a payment has arrived. */
export async function checkFonepay(reference: string): Promise<PaymentResult> {
  if (!isReference(reference)) return { ok: false, message: NOT_CHECKED };
  const result = await guarded((token) => check(reference, token), NOT_CHECKED);
  if (result.ok && result.payment.status === "paid") refresh();
  return result;
}
