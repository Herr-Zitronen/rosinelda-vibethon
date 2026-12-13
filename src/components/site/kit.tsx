"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { PublicProduct } from "@/server/public";
import { useIsReducedMotion } from "./motion/hooks";

/** Recorte sin fondo del producto, si existe. */
export function cutoutOf(p: PublicProduct): string | null {
  return (p as PublicProduct & { imagenRecorteUrl?: string | null }).imagenRecorteUrl ?? null;
}

/** Título de sección: pastilla amarilla (texto marrón) + H2 fluido. */
export function SectionTitle({ kicker, title, children, className }: { kicker?: string; title: string; children?: ReactNode; className?: string }) {
  const reduce = useIsReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {kicker && <span className="mb-5 inline-block rounded-full bg-yellow px-4 py-1.5 font-sans text-sm font-semibold text-brown">{kicker}</span>}
      <h2 className="font-display text-[clamp(2rem,4.5vw,4rem)] leading-none tracking-[-0.02em] text-brown dark:text-fg">{title}</h2>
      {children ? <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.6] text-fg-muted sm:text-lg">{children}</p> : null}
    </motion.div>
  );
}
