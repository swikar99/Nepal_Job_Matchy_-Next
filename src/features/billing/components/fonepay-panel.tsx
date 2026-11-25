"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon, LoaderCircleIcon, LockIcon } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { checkFonepay, startFonepay } from "../actions";
import type { FonepayPayment, PaymentResult } from "../payment-types";
import { useT } from "#i18n";

// The API allows ten checks a minute, and Fonepay has limits of its own.
const CHECK_EVERY = 15_000;
/** After this we stop asking by ourselves. The code may still be paid, so the button stays. */
const WATCH_FOR = 5 * 60_000;

const STEPS = ["Open your bank app, eSewa, Khalti or IME Pay", "Choose Scan & Pay", "Scan this code", "Check the amount and enter your PIN"];
const LOST = "Something went wrong. Check your connection and try again.";

export function FonepayPanel({ planId, tierId, planName, price }: { planId: number; tierId: number; planName: string; price: string }) {
  const tr = useT();
  const [payment, setPayment] = useState<FonepayPayment | null>(null);
  const [busy, setBusy] = useState<"start" | "check" | null>(null);
  const [note, setNote] = useState<{ text: string; bad?: boolean; login?: boolean } | null>(null);
  const [wait, setWait] = useState(0);
  const [watching, setWatching] = useState(false);
  const working = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const reference = payment?.status === "unpaid" ? payment.reference : null;
  const paid = payment?.status === "paid";

  const take = useCallback((result: PaymentResult, asked: boolean, starting = false) => {
    if (!result.ok) {
      if (result.wait) setWait(result.wait);
      if (result.expired) setWatching(false);
      // A missed background check isn't worth alarming anyone about.
      if (asked || result.expired) setNote({ text: result.message, bad: true, login: result.expired });
      return;
    }
    const fresh = result.payment;
    // A late answer mustn't reopen a code that was put away, unless it has been paid.
    setPayment((before) => (fresh.status === "paid" || starting || before?.reference === fresh.reference ? { ...fresh, qr: fresh.qr || before?.qr || "" } : before));
    if (result.payment.status === "failed") setNote({ text: "This payment didn't go through. You can get a new code.", bad: true });
    else if (result.payment.status === "unpaid" && asked) setNote({ text: "Not paid yet. It can take a minute after you pay." });
    else setNote(null);
  }, []);

  async function start() {
    if (working.current || wait > 0) return;
    working.current = true;
    setBusy("start");
    setNote(null);
    const result = await startFonepay(planId, tierId).catch((): PaymentResult => ({ ok: false, message: LOST }));
    take(result, !result.ok, true);
    if (result.ok) {
      setWatching(true);
      requestAnimationFrame(() => heading.current?.focus());
    }
    setBusy(null);
    working.current = false;
  }

  const look = useCallback(async (ref: string, asked: boolean) => {
    if (working.current) return;
    working.current = true;
    if (asked) setBusy("check");
    take(await checkFonepay(ref).catch((): PaymentResult => ({ ok: false, message: LOST })), asked);
    if (asked) setBusy(null);
    working.current = false;
  }, [take]);

  useEffect(() => {
    if (!reference || !watching || wait > 0) return;
    const timer = setInterval(() => { if (!document.hidden) void look(reference, false); }, CHECK_EVERY);
    // People come back here straight from their bank app.
    const back = () => { if (!document.hidden) void look(reference, false); };
    document.addEventListener("visibilitychange", back);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", back); };
  }, [reference, watching, wait, look]);

  useEffect(() => {
    if (!reference) return;
    const timer = setTimeout(() => setWatching(false), WATCH_FOR);
    return () => clearTimeout(timer);
  }, [reference]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  useEffect(() => { if (paid) heading.current?.focus(); }, [paid]);

  const message = (
    <div role="status" className="empty:hidden">
      {note && <p className={`mt-4 rounded-xl px-4 py-3 ${note.bad ? "bg-destructive/10 text-destructive" : "bg-primary-50"}`}>
        {tr(note.text)}{note.login && <>{" "}<Link href="/login" className="font-semibold underline">{tr("Log in")}</Link></>}
      </p>}
      {wait > 0 && <p className="mt-3 text-muted-foreground">{tr("You can try again in {0} seconds.", wait)}</p>}
    </div>
  );

  if (paid) {
    return (
      <div>
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><CheckIcon aria-hidden className="size-8" /></span>
        <h2 ref={heading} tabIndex={-1} className="mt-5 font-heading text-2xl font-bold tracking-tight outline-none">{tr("Payment received")}</h2>
        <p className="mt-2">{tr("Your {0} plan is active. You can post a job now.", planName)}</p>
        <p className="mt-2 text-sm break-all text-muted-foreground">{tr("Reference: {0}", payment.reference)}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="xl" variant="accent"><Link href="/employer/jobs/new" prefetch={false}>{tr("Post a job")}</Link></Button>
          <Button asChild size="xl" variant="outline"><Link href="/settings/billing" prefetch={false}>{tr("See your plans")}</Link></Button>
        </div>
      </div>
    );
  }

  if (payment?.status === "unpaid") {
    return (
      <div>
        <h2 ref={heading} tabIndex={-1} className="font-heading text-2xl font-bold tracking-tight outline-none">{tr("Scan to pay")}</h2>
        <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-1 2xl:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="mx-auto w-full max-w-64 rounded-2xl border bg-white p-4 text-center shadow-soft">
            <QRCodeSVG value={payment.qr} level="M" marginSize={2} title={tr("Fonepay QR code")} className="h-auto w-full" />
            <Image src="/images/fonepay.png" alt="Fonepay" width={500} height={153} className="mx-auto mt-3 h-6 w-auto" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{tr("Amount to pay")}</p>
            <p className="font-heading text-3xl font-bold tracking-tight tabular-nums">{tr("NPR {0}", payment.amount.toLocaleString("en-IN"))}</p>
            <ol className="mt-4 space-y-2">
              {STEPS.map((step, i) => <li key={step} className="flex gap-3"><span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary">{i + 1}</span><span className="min-w-0">{tr(step)}</span></li>)}
            </ol>
            <p className="mt-4 text-sm break-all text-muted-foreground">{tr("Reference: {0}", payment.reference)}</p>
          </div>
        </div>
        {message}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button size="xl" disabled={busy !== null || wait > 0} onClick={() => look(payment.reference, true)}>
            {busy === "check" && <LoaderCircleIcon aria-hidden className="animate-spin" />}{busy === "check" ? tr("Checking…") : tr("I've paid, check now")}
          </Button>
          <Button size="xl" variant="outline" disabled={busy !== null} onClick={() => { setPayment(null); setNote(null); }}>{tr("Back")}</Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{watching ? tr("This page checks for your payment by itself. Keep it open.") : tr("We've stopped checking by ourselves. If you've paid, press the button. Don't pay twice.")}</p>
      </div>
    );
  }

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="font-heading text-2xl font-bold tracking-tight outline-none">{tr("Pay with Fonepay")}</h2>
      <p className="mt-3 max-w-xl leading-relaxed">{tr("Pay by QR code from your bank app, eSewa, Khalti or IME Pay. Your plan starts as soon as the payment arrives.")}</p>
      <Image src="/images/fonepay.png" alt="Fonepay" width={500} height={153} className="mt-5 h-9 w-auto" />
      {message}
      <Button size="xl" variant="accent" disabled={busy !== null || wait > 0} onClick={start} className="mt-6 w-full sm:h-13 sm:w-auto sm:px-8">
        {busy ? <LoaderCircleIcon aria-hidden className="animate-spin" /> : <LockIcon aria-hidden />}
        {busy ? tr("Getting your code…") : payment?.status === "failed" ? tr("Get a new code") : tr("Pay {0}", price)}
      </Button>
    </div>
  );
}
