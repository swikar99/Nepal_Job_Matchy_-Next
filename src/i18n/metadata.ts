import "server-only";
import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/seo";
import { getT } from "./server";

type Plain = Omit<Metadata, "title" | "description"> & { title?: string; description?: string };

/** Page titles and descriptions in the page's language. */
export const pageMetadata = (meta: Plain) => async (): Promise<Metadata> => {
  const t = await getT();
  const path = meta.alternates?.canonical;
  const title = meta.title && t(meta.title);
  const description = meta.description && t(meta.description);
  return {
    ...meta,
    ...(title && { title }),
    ...(description && { description }),
    ...(typeof path === "string" && title && description && publicPageMetadata(path, t.lang, title, description)),
  };
};
