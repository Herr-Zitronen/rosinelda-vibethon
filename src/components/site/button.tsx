"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { TransitionLink } from "./transition";

type Variant = "primary" | "light" | "outline";

const BASE =
  "group/btn inline-flex min-h-[52px] items-center gap-3 rounded-full py-1.5 pl-[26px] pr-1.5 font-display text-[17px] leading-none transition-[transform,background-color,color,box-shadow] duration-200 active:scale-[.97] disabled:opacity-50";
const VARIANTS: Record<Variant, { box: string; dot: string }> = {
  primary: { box: "bg-red text-white shadow-[0_12px_26px_-10px_rgba(187,31,52,.65)] hover:bg-[#a31b2e]", dot: "bg-white text-red" },
  light: { box: "bg-[#FFF4E0] text-brown hover:bg-white", dot: "bg-red text-white" },
  outline: { box: "border-2 border-brown text-brown hover:bg-brown hover:text-[#FFF4E0] dark:border-fg dark:text-fg dark:hover:bg-fg dark:hover:text-brown", dot: "bg-brown text-[#FFF4E0] dark:bg-fg dark:text-brown" },
};

function Inner({ children, variant }: { children: ReactNode; variant: Variant }) {
  return (
    <>
      <span>{children}</span>
      <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full", VARIANTS[variant].dot)}>
        <ArrowRight className="size-5 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover/btn:translate-x-[5px] group-hover/btn:-rotate-45 group-focus-visible/btn:translate-x-[5px] group-focus-visible/btn:-rotate-45" strokeWidth={2} />
      </span>
    </>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button type="button" className={cn(BASE, VARIANTS[variant].box, className)} {...rest}>
      <Inner variant={variant}>{children}</Inner>
    </button>
  );
}

/** Enlace con aspecto de botón. Interno -> TransitionLink; externo (http, tel, mailto) -> <a>. */
export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
  external,
  color,
  label,
  ...rest
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
  external?: boolean;
  /** Color/nombre de la página destino para la cortina de transición. */
  color?: string;
  label?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children" | "color">) {
  const cls = cn(BASE, VARIANTS[variant].box, className);
  if (external || !href.startsWith("/")) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        <Inner variant={variant}>{children}</Inner>
      </a>
    );
  }
  return (
    <TransitionLink href={href} color={color} label={label} className={cls} {...rest}>
      <Inner variant={variant}>{children}</Inner>
    </TransitionLink>
  );
}
