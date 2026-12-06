import { notFound } from "next/navigation";

// This route always returns a 404 instead of rendering a page to prefetch.
export const instant = false;

/** Any address with no page. */
export default function MissingPage() {
  notFound();
}
