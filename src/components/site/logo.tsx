import Image from "next/image";
import { cn } from "@/lib/cn";

/** Logo oficial (imagen). En modo oscuro va sobre un óvalo crema para no perder contraste. */
export function Logo({ className, size = 56, alt }: { className?: string; size?: number; alt: string }) {
  return (
    <span className={cn("inline-grid place-items-center rounded-2xl p-1 dark:bg-[#fbf6ec]", className)}>
      <Image src="/brand/rosinelda-logo.svg" alt={alt} width={size} height={Math.round(size * 1.04)} priority style={{ height: "auto" }} />
    </span>
  );
}
