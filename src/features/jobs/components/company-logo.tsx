import Image from "next/image";
import { cn } from "@/lib/utils";

/** Logos drawn in white for dark backgrounds, going by their file names. */
const isLight = (logo: string) => /(^|[-_/])(light|white)[-_](logo|version)|logo[-_](light|white)/i.test(decodeURI(logo));

/** A square company logo, or the company's initial. The name goes beside it. */
export function CompanyLogo({ name, logo, size = 44 }: { name: string; logo: string | null; size?: number }) {
  return (
    <span
      aria-hidden
      className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-xl border font-heading font-bold text-primary shadow-xs", logo && isLight(logo) ? "border-transparent bg-primary-900 p-1" : "bg-white")}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {logo ? <Image src={logo} alt="" width={size} height={size} className="size-full object-contain" /> : name.trim().charAt(0).toUpperCase() || "J"}
    </span>
  );
}

/** A company logo standing in for its name. Companies without one keep their name. */
export function LogoTile({ name, logo, className }: { name: string; logo: string | null; className?: string }) {
  return (
    <span className={cn("flex items-center justify-center overflow-hidden rounded-2xl px-4 py-2", logo && isLight(logo) ? "bg-primary-900" : "bg-white", className)}>
      {logo ? (
        <Image src={logo} alt={name} title={name} width={240} height={120} draggable={false} className="h-full w-full object-contain" />
      ) : (
        <span className="line-clamp-3 text-center font-heading text-[0.95rem] leading-tight font-semibold text-balance text-primary">{name}</span>
      )}
    </span>
  );
}
