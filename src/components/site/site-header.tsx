"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "./logo";

export type NavLink = { href: string; label: string };

export function SiteHeader({ nombre, links }: { nombre: string; links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.documentElement.style.scrollBehavior = "";
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-all duration-300 ${
        scrolled ? "border-border bg-bg/80 shadow-sm" : "border-transparent bg-bg/55"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="#inicio" aria-label={`${nombre}, ir al inicio`} className="shrink-0">
          <Logo size={48} alt={nombre} />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2.5 text-[0.95rem] text-brown transition hover:bg-yellow dark:text-fg dark:hover:bg-brown-light"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-fg-muted transition hover:text-fg sm:inline-flex"
          >
            <LogIn className="size-4" aria-hidden /> Ingresar
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full bg-red text-white md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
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
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-bg md:hidden"
          >
            <ul className="mx-auto flex max-w-6xl flex-col gap-1 p-4">
              {links.map((l, i) => (
                <motion.li key={l.href} initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 * i + 0.1 }}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center rounded-2xl px-4 font-display text-xl text-brown hover:bg-yellow dark:text-fg dark:hover:bg-brown-light"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
              <li>
                <Link href="/login" className="flex min-h-12 items-center gap-2 rounded-2xl px-4 text-fg-muted">
                  <LogIn className="size-4" aria-hidden /> Ingresar
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
