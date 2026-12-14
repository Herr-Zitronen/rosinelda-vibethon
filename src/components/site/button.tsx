"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { PointerEvent } from "react";
import { IconArrowRight } from "./icons";
import { cn } from "@/lib/cn";
import { TransitionLink } from "./transition";

type Variant = "primary" | "light" | "outline";

/** Botón "Sello": placa marrón con sombra dura y mancha de café al presionar (ver .plate en globals.css). */
const BASE =
  "plate group/btn inline-flex min-h-12 select-none items-center justify-center gap-3 px-6 py-2 font-display text-cta font-bold uppercase leading-none tracking-wide aria-disabled:cursor-not-allowed aria-disabled:opacity-50 disabled:cursor-not-allowed disabled:opacity-50";
const VARIANTS: Record<Variant, string> = {
  primary: "",
  light: "plate-sec",
  outline: "plate-sec",
};

/** Mancha de tinta: ubica el punto de contacto y reinicia la animación. */
function stain(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--x", `${e.clientX - r.left}px`);
  el.style.setProperty("--y", `${e.clientY - r.top}px`);
  el.classList.remove("ink");
  void el.offsetWidth;
  el.classList.add("ink");
}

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
        <IconArrowRight className="plate-arrow size-5 shrink-0" />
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
      onPointerDown={stain}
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
      <a href={href} className={cls} onPointerDown={stain} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        <Inner>{children}</Inner>
      </a>
    );
  }
  return (
    <TransitionLink href={href} color={color} label={label} className={cls} onPointerDown={stain} {...rest}>
      <Inner>{children}</Inner>
    </TransitionLink>
  );
}
