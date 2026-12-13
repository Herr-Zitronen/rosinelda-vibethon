"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { House, IceCreamCone, MapPin, Menu as MenuIcon, UtensilsCrossed, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { ButtonLink } from "./button";
import { useLenis } from "./motion/smooth-scroll";
import { NAV_LINKS, type NavLink } from "./routes";
import { Socials } from "./socials";
import { TransitionLink } from "./transition";

export type { NavLink };

const CREAM = "#FFF4E0";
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
  featured,
}: {
  nombre: string;
  settings: Record<string, string>;
  featured: { src: string; alt: string } | null;
}) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const [glass, setGlass] = useState(false);
  const [hidden, setHidden] = useState(false);
  const header = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const origin = useRef({ x: 0, y: 0 });
  const mountedRef = useRef(false);
  mountedRef.current = mounted;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setGlass(y > 40);
      const focusInside = header.current?.contains(document.activeElement) ?? false;
      if (y < last || y < 200 || mountedRef.current || focusInside) setHidden(false);
      else if (y > last + 2) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Al navegar, la cortina ya cubre la pantalla: cierra el menú sin animar.
  useEffect(() => {
    setMounted(false);
    setClosing(false);
  }, [pathname]);

  const openMenu = () => {
    const r = btn.current?.getBoundingClientRect();
    origin.current = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth - 60, y: 40 };
    setClosing(false);
    setMounted(true);
  };
  const closeMenu = () => setClosing(true);
  const afterClose = () => {
    setMounted(false);
    setClosing(false);
    btn.current?.focus();
  };

  return (
    <>
      <header
        ref={header}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${hidden ? "-translate-y-[110%]" : "translate-y-0"} ${
          glass ? "bg-bg/75 shadow-[0_1px_0_rgba(97,52,14,.1)] backdrop-blur-xl" : "bg-transparent"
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
              onClick={openMenu}
              aria-expanded={mounted && !closing}
              aria-haspopup="dialog"
              aria-controls="menu-overlay"
              className="press inline-flex min-h-12 items-center gap-2.5 rounded-full bg-brown px-5 font-display text-[17px] leading-none text-[#FFF4E0] ring-2 ring-[#FFF4E0]/60 transition hover:bg-brown-light"
            >
              Menú
              <MenuIcon className="size-5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <nav aria-label="Navegación rápida" className="pointer-events-auto mx-auto flex max-w-md gap-1 rounded-full bg-brown p-1.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,.55)] ring-1 ring-[#FFF4E0]/25">
          {DOCK.map(({ href, label, Icon }) => {
            const on = isActive(pathname, href);
            return (
              <TransitionLink
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full font-display text-[11.5px] leading-none transition-colors ${on ? "bg-white/10 text-yellow" : "text-[#FFF4E0]/85 hover:text-white"}`}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                {label}
              </TransitionLink>
            );
          })}
        </nav>
      </div>

      {mounted && (
        <MenuOverlay
          origin={origin.current}
          closing={closing}
          pathname={pathname}
          nombre={nombre}
          settings={settings}
          featured={featured}
          onClose={closeMenu}
          onClosed={afterClose}
        />
      )}
    </>
  );
}

function MenuOverlay({
  origin,
  closing,
  pathname,
  nombre,
  settings,
  featured,
  onClose,
  onClosed,
}: {
  origin: { x: number; y: number };
  closing: boolean;
  pathname: string;
  nombre: string;
  settings: Record<string, string>;
  featured: { src: string; alt: string } | null;
  onClose: () => void;
  onClosed: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const radius = () => Math.hypot(window.innerWidth, window.innerHeight);
  const at = `${origin.x}px ${origin.y}px`;

  useEffect(() => {
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
    };
  }, [lenis]);

  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      if (reduce()) {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        return;
      }
      gsap.fromTo(el, { clipPath: `circle(0px at ${at})` }, { clipPath: `circle(${radius()}px at ${at})`, duration: 0.8, ease: "expo.out", clearProps: "clipPath" });
      gsap.fromTo(".ov-in", { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.07, delay: 0.25 });
      gsap.fromTo(".ov-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.5, stagger: 0.1 });
    }, el);
    closeBtn.current?.focus({ preventScroll: true });
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!closing) return;
    const el = root.current!;
    if (reduce()) {
      gsap.to(el, { opacity: 0, duration: 0.15, onComplete: onClosed });
      return;
    }
    gsap.fromTo(el, { clipPath: `circle(${radius()}px at ${at})` }, { clipPath: `circle(0px at ${at})`, duration: 0.55, ease: "power3.inOut", onComplete: onClosed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const f = Array.from(root.current!.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")).filter((n) => n.offsetParent !== null);
    if (f.length === 0) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      ref={root}
      id="menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-red px-[5vw] pb-6 pt-4 text-[#FFF4E0]"
    >
      <div className="flex items-center justify-between">
        <TransitionLink href="/" aria-label={`${nombre}, ir al inicio`} onClick={() => pathname === "/" && onClose()} className="rounded-full">
          <span className="grid size-12 place-items-center rounded-full bg-white md:size-14">
            <Image src="/brand/rosinelda-logo.svg" alt="" width={40} height={42} style={{ height: "auto" }} className="w-8 md:w-10" />
          </span>
        </TransitionLink>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          className="press inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#FFF4E0] px-5 font-display text-[17px] leading-none text-brown transition hover:bg-white"
        >
          Cerrar
          <X className="size-5" strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      <div className="relative flex flex-1 items-center py-6">
        <nav aria-label="Menú principal" className="relative z-10">
          <ul className="space-y-1 sm:space-y-2">
            {NAV_LINKS.map((l) => {
              const on = isActive(pathname, l.href);
              return (
                <li key={l.href} className="overflow-hidden pb-[0.06em]">
                  <span className="ov-in block">
                    <TransitionLink
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      onClick={() => l.href === pathname && onClose()}
                      className="group/roll inline-flex min-h-12 items-center gap-4 font-display text-[clamp(2.5rem,7vw,6rem)] leading-[1.05] tracking-[-0.02em]"
                    >
                      {on && <span aria-hidden className="size-[0.28em] shrink-0 rounded-full bg-yellow" />}
                      <span className="relative block overflow-hidden pb-[0.08em]">
                        <span className="block transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full">{l.label}</span>
                        <span aria-hidden className="absolute inset-x-0 top-full block text-yellow transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full">{l.label}</span>
                      </span>
                    </TransitionLink>
                  </span>
                </li>
              );
            })}
          </ul>
        </nav>
        {featured && (
          <div className="ov-fade pointer-events-none absolute right-[2vw] top-1/2 hidden aspect-square w-[min(36vw,520px)] -translate-y-1/2 rotate-[8deg] lg:block">
            <Image src={featured.src} alt="" fill sizes="36vw" className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.3)]" />
          </div>
        )}
      </div>

      <div className="ov-fade flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-t border-[#FFF4E0]/25 pt-5 text-sm leading-relaxed">
        <div className="space-y-1">
          {settings.direccion && <p>{settings.direccion}</p>}
          {settings.horario && <p className="text-[#FFF4E0]/85">{settings.horario}</p>}
        </div>
        <Socials settings={settings} tone="dark" />
      </div>
    </div>
  );
}
