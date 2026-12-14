"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { openStatus, parseHorario, type OpenStatus } from "@/lib/open-hours";
import { IconBurger, IconInicio, IconMenu, IconSabores, IconVisitanos, IconX } from "./icons";
import { ButtonLink } from "./button";
import { MenuIndex } from "./menu-index";
import { NAV_LINKS, type NavLink } from "./routes";
import { TransitionLink } from "./transition";

export type { NavLink };

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

const DOCK = [
  { href: "/", label: "Inicio", Icon: IconInicio },
  { href: "/menu", label: "Menú", Icon: IconMenu },
  { href: "/pedido", label: "Pedido", Icon: IconSabores },
  { href: "/visitanos", label: "Visítanos", Icon: IconVisitanos },
];

const PEDIDO_KEY = "rosinelda-pedido";

function readCount(): number {
  try {
    const raw = JSON.parse(window.localStorage.getItem(PEDIDO_KEY) ?? "[]");
    if (!Array.isArray(raw)) return 0;
    return raw.reduce((n: number, it: { q?: unknown }) => n + (typeof it?.q === "number" && it.q > 0 ? it.q : 0), 0);
  } catch {
    return 0;
  }
}

export function SiteHeader({
  nombre,
  settings,
  previews,
}: {
  nombre: string;
  settings: Record<string, string>;
  /** Recorte de producto por ruta, para la vista previa del índice. */
  previews: Record<string, string | null>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [count, setCount] = useState(0);
  const range = useMemo(() => parseHorario(settings.horario), [settings.horario]);
  const [status, setStatus] = useState<OpenStatus | null>(null);
  const header = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  openRef.current = open;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const focusInside = header.current?.contains(document.activeElement) ?? false;
      if (y < last || y <= 120 || openRef.current || focusInside) setHidden(false);
      else if (y > last + 2) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const show = () => setHidden(false);
    window.addEventListener("header:show", show);
    return () => window.removeEventListener("header:show", show);
  }, []);

  useEffect(() => {
    const sync = () => setCount(readCount());
    sync();
    window.addEventListener("pedido:change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("pedido:change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!range) {
      setStatus(null);
      return;
    }
    const tick = () => setStatus(openStatus(range, Date.now()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [range]);

  // Al navegar, la cortina ya cubre la pantalla: cierra el índice sin animar.
  useEffect(() => {
    setInstant(true);
    setOpen(false);
  }, [pathname]);

  const toggle = () => {
    setInstant(false);
    setOpen((o) => !o);
  };

  return (
    <>
      <header
        ref={header}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 border-b-2 border-ink bg-white transition-transform duration-[450ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${hidden ? "-translate-y-[calc(100%+10px)]" : "translate-y-0"}`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-[4vw] md:h-[4.75rem] md:gap-7">
          <TransitionLink href="/" aria-label={`${nombre}, ir al inicio`} className="shrink-0">
            <span className="grid size-12 place-items-center border-2 border-ink bg-white shadow-[3px_3px_0_var(--ink)] md:size-[3.25rem]">
              <Image src="/brand/rosinelda-logo.svg" alt="" width={40} height={42} priority style={{ height: "auto" }} className="w-8 md:w-10" />
            </span>
          </TransitionLink>
          <nav aria-label="Principal" className="hidden gap-[26px] md:flex">
            {NAV_LINKS.map((l) => {
              const on = isActive(pathname, l.href);
              return (
                <TransitionLink
                  key={l.href}
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  className={`hd-link relative inline-flex min-h-11 items-center font-display text-[17px] font-bold uppercase text-brown`}
                >
                  {l.label}
                </TransitionLink>
              );
            })}
          </nav>
          {status && (
            <p aria-live="polite" className="ml-auto hidden items-center gap-2 text-sm font-semibold text-brown lg:flex">
              <span aria-hidden className={`hd-dot ${status.open ? "" : "off"}`} />
              {status.open ? `Abierto · ${status.label.replace("Cierra a las", "cierra a las")}` : `Cerrado · ${status.label.replace("Abre a las", "abre a las")}`}
            </p>
          )}
          <div className={`ml-auto flex items-center gap-2 md:gap-3 ${status ? "lg:ml-0" : ""}`}>
            <span data-order-target className="inline-flex max-md:hidden">
            <ButtonLink href="/pedido">
              Pedir
              {count > 0 && (
                <span className="ml-1 inline-grid min-w-6 place-items-center bg-white px-1.5 text-[14px] leading-6 text-brown">
                  {count}
                  <span className="sr-only"> en tu pedido</span>
                </span>
              )}
            </ButtonLink>
            </span>
            <button
              ref={btn}
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="menu-index"
              className="plate plate-sec inline-flex min-h-12 items-center gap-2.5 px-5 font-display text-cta font-bold uppercase leading-none tracking-wide"
            >
              {open ? "Cerrar" : "Menú"}
              {open ? <IconX className="size-5" /> : <IconBurger className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <nav aria-label="Navegación rápida" className="pointer-events-auto mx-auto flex max-w-md gap-1 border-2 border-ink bg-ink p-1.5 shadow-[4px_4px_0_var(--ink)]">
          {DOCK.map(({ href, label, Icon }) => {
            const on = isActive(pathname, href);
            return (
              <TransitionLink
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                {...(href === "/pedido" ? { "data-order-target": "" } : {})}
                className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 font-display text-label transition-colors ${on ? "bg-white text-brown" : "text-white/85 hover:text-white"}`}
              >
                <Icon className="size-6" />
                {label}
              </TransitionLink>
            );
          })}
        </nav>
      </div>

      <MenuIndex
        open={open}
        instant={instant}
        links={NAV_LINKS}
        previews={previews}
        pathname={pathname}
        settings={settings}
        toggleRef={btn}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
