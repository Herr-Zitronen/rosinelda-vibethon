"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { TransitionLink } from "./transition";

type Variant = "primary" | "light" | "outline";

/** Botón "Placa": rectángulo con borde y placa dura marrón (ver .plate en globals.css). */
const BASE =
  "plate group/btn relative inline-flex min-h-12 select-none items-center justify-center gap-3 border-2 border-brown px-6 py-2 font-display text-cta font-bold uppercase leading-none tracking-wide focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-red aria-disabled:cursor-not-allowed aria-disabled:opacity-50 disabled:cursor-not-allowed disabled:opacity-50";
const VARIANTS: Record<Variant, string> = {
  primary: "bg-red text-white hover:bg-[#a31b2e]",
  light: "bg-white text-brown hover:bg-beige",
  outline: "bg-white text-brown hover:bg-beige",
};

function Dots() {
  return (
    <span aria-hidden className="dots inline-flex gap-1">
      <span className="size-1.5 rounded-full bg-current" />
      <span className="size-1.5 rounded-full bg-current" />
      <span className="size-1.5 rounded-full bg-current" />
    </span>
  );
}

function Inner({ children, loading }: { children: ReactNode; loading?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {loading ? (
        <Dots />
      ) : (
        <span aria-hidden className="relative block size-5 shrink-0 overflow-hidden">
          <ArrowRight className="plate-arrow-out absolute inset-0 size-5" strokeWidth={2.5} />
          <ArrowRight className="plate-arrow-in absolute inset-0 size-5" strokeWidth={2.5} />
        </span>
      )}
    </>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  loading,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; /** Estado de carga para formularios: aria-busy, bloquea el reenvío. */ loading?: boolean }) {
  return (
    <button
      type="button"
      className={cn(BASE, VARIANTS[variant], className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      {...rest}
      onClick={loading ? (e) => e.preventDefault() : rest.onClick}
    >
      <Inner loading={loading}>{children}</Inner>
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
  const cls = cn(BASE, VARIANTS[variant], className);
  if (external || !href.startsWith("/")) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        <Inner>{children}</Inner>
      </a>
    );
  }
  return (
    <TransitionLink href={href} color={color} label={label} className={cls} {...rest}>
      <Inner>{children}</Inner>
    </TransitionLink>
  );
}
