import "server-only";
import type { Metadata } from "next";
import { getT } from "./server";

type Plain = Omit<Metadata, "title" | "description"> & { title?: string; description?: string };

/** Page titles and descriptions in the page's language. */
export const pageMetadata = (meta: Plain) => async (): Promise<Metadata> => {
  const t = await getT();
  const path = meta.alternates?.canonical;
  return {
    ...meta,
    ...(meta.title && { title: t(meta.title) }),
    ...(meta.description && { description: t(meta.description) }),
    ...(typeof path === "string" && {
      alternates: { canonical: t.lang === "ne" ? `/ne${path === "/" ? "" : path}` : path, languages: { en: path, ne: `/ne${path === "/" ? "" : path}` } },
    }),
  };
};
