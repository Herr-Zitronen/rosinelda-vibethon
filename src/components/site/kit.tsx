"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { PublicProduct } from "@/server/public";
import { useIsReducedMotion } from "./motion/hooks";
import { DUR, EASE } from "./motion/tokens";

/** Recorte sin fondo del producto, si existe. */
export function cutoutOf(p: PublicProduct): string | null {
  return (p as PublicProduct & { imagenRecorteUrl?: string | null }).imagenRecorteUrl ?? null;
}

/** Título de sección: H2 fluido con una frase de apoyo opcional. */
export function SectionTitle({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  const reduce = useIsReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: DUR.enter, ease: EASE.expo }}
    >
      <h2 className="font-display text-h2 text-brown dark:text-fg">{title}</h2>
      {children ? <p className="mt-4 max-w-[52ch] text-body text-fg-muted">{children}</p> : null}
    </motion.div>
  );
}
