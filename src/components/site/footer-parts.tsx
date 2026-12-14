"use client";
import { useMemo, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { parseHorario, openStatus } from "@/lib/open-hours";
import { useOpenStatus } from "./live-strip";
import { useLenis } from "./motion/smooth-scroll";

/** Columna del pie que sube y aparece con retardo escalonado. */
export function FooterCol({ index, className, children }: { index: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.215, 0.61, 0.355, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Chip abierto/cerrado en vivo según el horario guardado. */
export function FooterStatus({ horario }: { horario?: string }) {
  const range = useMemo(() => parseHorario(horario), [horario]);
  const st = useOpenStatus(range ?? { open: 0, close: 0 }, range ? openStatus(range, Date.now()) : { open: false, label: "" });
  if (!range) return null;
  return (
    <p aria-live="polite" className="inline-flex items-center gap-2 border-2 border-white/30 px-3 py-2 text-label font-semibold text-white">
      <span aria-hidden className={`size-2.5 ${st.open ? "bg-sky" : "bg-yellow"}`} />
      {st.open ? "Abierto ahora" : "Cerrado ahora"}
      <span className="font-normal text-white/80">· {st.label}</span>
    </p>
  );
}

/** Recorte de producto que asoma sobre el borde superior y flota suavemente. */
export function FooterCutout({ src }: { src: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute right-[8%] top-0 z-10 w-[clamp(110px,16vw,220px)] -translate-y-[62%]"
      animate={reduce ? undefined : { y: [0, -10, 0], rotate: [-3, 2, -3] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <Image src={src} alt="" width={440} height={440} sizes="220px" className="h-auto w-full drop-shadow-[0_10px_0_rgba(42,22,8,.35)]" />
    </motion.div>
  );
}

/** Placa cuadrada para volver arriba (Lenis si existe). */
export function BackToTop() {
  const lenis = useLenis();
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      onClick={() => {
        if (lenis && !reduce) lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className="group/top inline-flex min-h-11 items-center gap-3 border-2 border-white/40 px-4 text-label font-semibold text-white transition-colors hover:border-yellow hover:bg-yellow hover:text-ink focus-visible:border-yellow focus-visible:bg-yellow focus-visible:text-ink"
    >
      Volver arriba
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5 transition-transform group-hover/top:-translate-y-0.5">
        <path d="M16 27V6" />
        <path d="m7 14 9-9 9 9" />
      </svg>
    </button>
  );
}
