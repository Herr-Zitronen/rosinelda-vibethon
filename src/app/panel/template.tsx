"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Transición de página del panel: fundido de 200 ms con subida de 8 px. */
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
