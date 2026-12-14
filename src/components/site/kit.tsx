"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { PublicProduct } from "@/server/public";
import { useIsReducedMotion } from "./motion/hooks";
import { SectionHeading } from "./motion/split-heading";
import { DUR, EASE } from "./motion/tokens";

/** Recorte sin fondo del producto, si existe. */
export function cutoutOf(p: PublicProduct): string | null {
  return (p as PublicProduct & { imagenRecorteUrl?: string | null }).imagenRecorteUrl ?? null;
}

/**
 * Título de sección: regla gruesa de 2px, nombre a la izquierda y un dato real (`meta`) a la derecha,
 * y debajo el título con máscara por líneas (E1). Sin `label` ni `meta` queda solo la regla.
 */
export function SectionTitle({ title, label, meta, children, className }: { title: string; label?: string; meta?: string; children?: ReactNode; className?: string }) {
  const reduce = useIsReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: DUR.enter, ease: EASE.expo }}
    >
      <div className="flex items-baseline justify-between gap-4 border-t-2 border-brown min-h-3 pt-3 font-display text-label font-bold uppercase tracking-wide text-brown dark:border-fg dark:text-fg">
        <span>{label}</span>
        {meta ? <span className="text-right tabular-nums">{meta}</span> : null}
      </div>
      <SectionHeading text={title} className="mt-6 font-display text-h2 text-brown dark:text-fg" />
      {children ? <p className="mt-4 max-w-[52ch] text-body">{children}</p> : null}
    </motion.div>
  );
}
