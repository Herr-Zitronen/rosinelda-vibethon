"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export type NavLink = { href: string; label: string };

export function SiteHeader({ nombre, links }: { nombre: string; links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const [glass, setGlass] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setGlass(y > 40);
      const focusInside = ref.current?.contains(document.activeElement) ?? false;
      if (y < last || y < 300 || openRef.current || focusInside) setHidden(false);
      else if (y > last + 2) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkCls =
    "relative inline-flex min-h-11 items-center px-1 font-display text-[1.05rem] text-brown after:absolute after:inset-x-1 after:bottom-1.5 after:h-0.5 after:origin-right after:scale-x-0 after:bg-red after:transition-transform after:duration-300 after:ease-[cubic-bezier(.22,1,.36,1)] hover:after:origin-left hover:after:scale-x-100 focus-visible:after:scale-x-100 " +
    (glass ? "dark:text-fg" : "dark:text-brown");

  return (
    <header
      ref={ref}
      onFocusCapture={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${hidden ? "-translate-y-[110%]" : "translate-y-0"} ${
        glass || open ? "bg-bg/75 shadow-[0_1px_0_rgba(97,52,14,.1)] backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-[4vw]">
        <Link href="#inicio" aria-label={`${nombre}, ir al inicio`} className="shrink-0 rounded-full">
          <span className="grid size-14 place-items-center rounded-full bg-white shadow-[0_6px_20px_rgba(97,52,14,.15)]">
            <Image src="/brand/rosinelda-logo.svg" alt="" width={40} height={42} priority style={{ height: "auto" }} />
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={linkCls}>{l.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href="#arma-tu-helado"
            className="hidden min-h-12 items-center rounded-full bg-red px-6 font-display text-lg text-white shadow-[0_10px_24px_-8px_rgba(187,31,52,.6)] transition active:scale-[.97] sm:inline-flex"
          >
            Pedir ahora
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full bg-red text-white md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" strokeWidth={1.75} aria-hidden /> : <Menu className="size-5" strokeWidth={1.75} aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-movil"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <ul className="mx-auto flex max-w-6xl flex-col gap-1 p-4">
              {links.map((l, i) => (
                <motion.li key={l.href} initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 * i + 0.1 }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-2xl px-4 font-display text-xl text-brown hover:bg-yellow dark:text-fg dark:hover:text-brown">
                    {l.label}
                  </a>
                </motion.li>
              ))}
              <motion.li initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 * links.length + 0.1 }}>
                <a href="#arma-tu-helado" onClick={() => setOpen(false)} className="mt-2 flex min-h-12 items-center justify-center rounded-full bg-red px-4 font-display text-xl text-white">Pedir ahora</a>
              </motion.li>
              <li>
                <Link href="/login" className="flex min-h-12 items-center gap-2 rounded-2xl px-4 text-fg-muted">
                  <LogIn className="size-5" strokeWidth={1.75} aria-hidden /> Ingresar
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
