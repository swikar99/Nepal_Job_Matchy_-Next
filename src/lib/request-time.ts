import "server-only";
import { connection } from "next/server";

/** The current time, read while answering a request and never prerendered. */
export async function requestTime() {
  await connection();
  return Date.now();
}
