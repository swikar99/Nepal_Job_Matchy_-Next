import Image from "next/image";
import { cn } from "@/lib/utils";

const TONES = ["bg-accent text-primary-900", "bg-matchy-sky text-primary-900", "bg-primary-500 text-white", "bg-primary text-white", "bg-matchy-yellow-200 text-primary-900", "bg-matchy-sky-200 text-primary-900"];

/** The same name always gets the same colour. */
export const toneOf = (name: string) => TONES[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % TONES.length];

export function Avatar({ name, photo, size = 40 }: { name: string; photo: string | null; size?: number }) {
  return photo ? (
    <Image src={photo} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-full font-heading font-bold", toneOf(name))} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {(name.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}
