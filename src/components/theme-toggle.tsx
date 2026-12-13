"use client";
import { Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** Vibe Pack · modo oscuro con transición animada. */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      aria-pressed={dark}
      className={cn("press relative grid size-11 place-items-center rounded-full border transition", className ?? "border-border bg-surface text-fg hover:bg-surface-2")}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? "moon" : "sun"} initial={{ rotate: -90, scale: 0, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
          {dark ? <Moon className="size-5" aria-hidden /> : <Sun className={cn("size-5", className ? "text-yellow" : "text-red")} aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
