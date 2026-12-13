"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { House, IceCreamCone, MapPin, Menu as MenuIcon, UtensilsCrossed, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { ButtonLink } from "./button";
import { MenuIndex } from "./menu-index";
import { NAV_LINKS, type NavLink } from "./routes";
import { TransitionLink } from "./transition";

export type { NavLink };

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

const DOCK = [
  { href: "/", label: "Inicio", Icon: House },
  { href: "/sabores", label: "Sabores", Icon: IceCreamCone },
  { href: "/menu", label: "Menú", Icon: UtensilsCrossed },
  { href: "/visitanos", label: "Visítanos", Icon: MapPin },
];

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
  const [glass, setGlass] = useState(false);
  const [hidden, setHidden] = useState(false);
  const header = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  openRef.current = open;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setGlass(y > 40);
      const focusInside = header.current?.contains(document.activeElement) ?? false;
      if (y < last || y < 200 || openRef.current || focusInside) setHidden(false);
      else if (y > last + 2) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${hidden ? "-translate-y-[110%]" : "translate-y-0"} ${
          glass && !open ? "bg-bg/75 shadow-[0_1px_0_rgba(97,52,14,.1)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-[4vw] md:h-[4.75rem]">
          <TransitionLink href="/" aria-label={`${nombre}, ir al inicio`} className="shrink-0 rounded-full">
            <span className="grid size-12 place-items-center rounded-full bg-white shadow-[0_6px_20px_rgba(97,52,14,.15)] md:size-14">
              <Image src="/brand/rosinelda-logo.svg" alt="" width={40} height={42} priority style={{ height: "auto" }} className="w-8 md:w-10" />
            </span>
          </TransitionLink>
          <div className="flex items-center gap-2 md:gap-3">
            <ThemeToggle />
            <ButtonLink href="/arma-tu-helado" className="max-md:hidden">Pedir</ButtonLink>
            <button
              ref={btn}
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="menu-index"
              className="press inline-flex min-h-12 items-center gap-2.5 rounded-full bg-brown px-5 font-display text-cta leading-none text-[#FFF4E3] ring-2 ring-[#FFF4E3]/60 transition hover:bg-brown-light"
            >
              {open ? "Cerrar" : "Menú"}
              {open ? <X className="size-5" strokeWidth={1.75} aria-hidden /> : <MenuIcon className="size-5" strokeWidth={1.75} aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <nav aria-label="Navegación rápida" className="pointer-events-auto mx-auto flex max-w-md gap-1 rounded-full bg-brown p-1.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,.55)] ring-1 ring-[#FFF4E3]/25">
          {DOCK.map(({ href, label, Icon }) => {
            const on = isActive(pathname, href);
            return (
              <TransitionLink
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full font-display text-label transition-colors ${on ? "bg-white/10 text-yellow" : "text-[#FFF4E3]/85 hover:text-white"}`}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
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
