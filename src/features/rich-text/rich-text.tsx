import { cn } from "@/lib/utils";
import { toHtml } from "./clean";

export const richStyles =
  "leading-relaxed break-words [&_h3]:pt-2 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-semibold [&_li]:mt-1.5 [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:marker:text-primary-500 [&>*+*]:mt-4";

/** Formatted text from an employer. It's cleaned here, whatever was stored. */
export function RichText({ html, className }: { html: string; className?: string }) {
  return <div className={cn("max-w-3xl", richStyles, className)} dangerouslySetInnerHTML={{ __html: toHtml(html) }} />;
}
