"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Aparece suavemente al entrar en pantalla. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center">
      <span className="inline-block rounded-full bg-yellow px-4 py-1 font-display text-sm text-brown">{kicker}</span>
      <h2 className="mt-3 font-display text-3xl text-brown dark:text-fg sm:text-5xl">{title}</h2>
      {children ? <p className="mt-3 text-fg-muted">{children}</p> : null}
    </Reveal>
  );
}
