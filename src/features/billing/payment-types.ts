/** "unpaid" may still become paid: the bank can be slow to tell us. */
export type PaymentStatus = "unpaid" | "paid" | "failed";

export type FonepayPayment = { reference: string; amount: number; qr: string; status: PaymentStatus; startedAt: string | null };

export type PaymentResult =
  | { ok: true; payment: FonepayPayment }
  | { ok: false; message: string; /** Seconds to wait before trying again. */ wait?: number; expired?: boolean };
