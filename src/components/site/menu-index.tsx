"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { useLenis } from "./motion/smooth-scroll";
import type { NavLink } from "./routes";
import { Socials } from "./socials";
import { TransitionLink } from "./transition";

const SHELL_ID = "page-shell";
const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

type Fixed = { el: HTMLElement; top: string };

/**
 * Menú M4 + M1: la página (`#page-shell`: main y footer) se corre a un lado y debajo aparece un índice
 * oscuro, rayado y numerado. El header, el dock y la cortina de transición quedan fuera del elemento que se mueve.
 */
export function MenuIndex({
  open,
  instant,
  links,
  previews,
  pathname,
  settings,
  toggleRef,
  onClose,
}: {
  open: boolean;
  /** Cierre sin animar (al navegar la cortina ya cubre la pantalla). */
  instant: boolean;
  links: NavLink[];
  /** Recorte por ruta (href -> src). */
  previews: Record<string, string | null>;
  pathname: string;
  settings: Record<string, string>;
  toggleRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const fixed = useRef<Fixed[]>([]);
  const state = useRef<{ shell: HTMLElement | null; overflow: string; on: boolean }>({ shell: null, overflow: "", on: false });
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  /** Deshace todo lo que se hizo al abrir. Es idempotente. */
  const release = (returnFocus: boolean) => {
    const st = state.current;
    if (!st.on) return;
    st.on = false;
    const shell = st.shell;
    if (shell) {
      gsap.killTweensOf(shell);
      gsap.set(shell, { clearProps: "transform,transformOrigin,willChange" });
      shell.removeAttribute("inert");
      shell.removeAttribute("aria-hidden");
      shell.style.boxShadow = "";
    }
    for (const f of fixed.current) f.el.style.top = f.top;
    fixed.current = [];
    document.body.style.overflow = st.overflow;
    lenisRef.current?.start();
    if (returnFocus) toggleRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    setSeen(true);
    const shell = document.getElementById(SHELL_ID);
    const el = root.current;
    if (!shell || !el) return;
    const st = state.current;
    st.shell = shell;
    st.on = true;
    st.overflow = document.body.style.overflow;
    const y = window.scrollY;

    lenisRef.current?.stop();
    document.body.style.overflow = "hidden";
    shell.setAttribute("inert", "");
    shell.setAttribute("aria-hidden", "true");

    const ctx = gsap.context(() => {
      if (rm) {
        // Sin deslizamiento: el índice cubre la página y aparece de golpe.
        gsap.set(el, { opacity: 1 });
        return;
      }
      // Un elemento con transform pasa a ser el bloque contenedor de sus hijos fixed (pines de ScrollTrigger):
      // se les suma el scroll actual para que no salten.
      fixed.current = [];
      shell.querySelectorAll<HTMLElement>("*").forEach((n) => {
        const cs = getComputedStyle(n);
        if (cs.position !== "fixed" || cs.top === "auto") return;
        fixed.current.push({ el: n, top: n.style.top });
        n.style.top = `${parseFloat(cs.top) + y}px`;
      });
      const wide = window.matchMedia("(min-width: 768px)").matches;
      gsap.set(shell, { willChange: "transform" });
      shell.style.boxShadow = "20px 0 40px rgba(0,0,0,.35)";
      // La página se corre a la izquierda y deja el índice entero a la vista (sin escala).
      gsap.to(shell, { xPercent: wide ? -78 : -88, duration: 0.9, ease: "expo.out" });
      gsap.fromTo(".mi-in", { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.2 });
      gsap.fromTo(".mi-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.4, stagger: 0.08 });
    }, el);

    el.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const dock = Array.from(document.querySelectorAll<HTMLElement>("nav[aria-label='Navegación rápida'] a"));
      const list = [toggleRef.current, ...Array.from(el.querySelectorAll<HTMLElement>("a[href]")), ...dock].filter(
        (n): n is HTMLElement => !!n && n.offsetParent !== null,
      );
      if (list.length === 0) return;
      const i = list.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      const next = i === -1 ? 0 : (i + (e.shiftKey ? -1 : 1) + list.length) % list.length;
      list[next].focus();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      ctx.kill();
      // Cierre: animar la vuelta y recién entonces liberar; si se navega, liberar de inmediato.
      if (instantRef.current || rm || !st.shell) {
        release(!instantRef.current);
        return;
      }
      const s = st.shell;
      gsap.to(s, { xPercent: 0, duration: 0.55, ease: "power3.inOut", onComplete: () => release(true) });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const instantRef = useRef(instant);
  instantRef.current = instant;

  // Si el componente se desmonta abierto, deja la página en su sitio.
  useEffect(() => () => release(false), []); // eslint-disable-line react-hooks/exhaustive-deps

  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : null;

  return (
    <nav
      ref={root}
      id="menu-index"
      aria-label="Menú principal"
      inert={!open}
      className={`fixed inset-y-0 right-0 w-[78%] bg-ink text-white max-md:w-[88%] ${open ? "visible" : "invisible"} ${reduced ? "z-[45]" : "z-0"}`}
      style={reduced && !open ? { opacity: 0 } : undefined}
    >
      <div className="relative z-[2] flex h-full flex-col overflow-y-auto pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-[5.5rem] md:pb-8 md:pt-[6.5rem]">
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 px-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:px-8">
          <ul className="self-center">
            {links.map((l, i) => {
              const on = isActive(pathname, l.href);
              return (
                <li key={l.href} className="overflow-hidden border-t border-white/25 last:border-b">
                  <span className="mi-in block">
                    <TransitionLink
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      onClick={() => l.href === pathname && onCloseRef.current()}
                      onPointerEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      className={`group/mi flex min-h-14 items-baseline gap-5 py-3 font-display text-[clamp(3rem,7vw,7rem)] font-bold leading-[.95] text-white outline-offset-[-3px] hover:text-yellow focus-visible:text-yellow ${on ? "text-yellow" : ""}`}
>
                      <span aria-hidden className="w-8 shrink-0 font-display text-[15px] tabular-nums opacity-70">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="transition-transform duration-[450ms] ease-out-expo group-hover/mi:translate-x-[18px] group-focus-visible/mi:translate-x-[18px] motion-reduce:transition-none">{l.label}</span>
                    </TransitionLink>
                  </span>
                </li>
              );
            })}
          </ul>
          <div aria-hidden className="relative hidden md:block">
            {seen &&
              links.map((l, i) => {
                const src = previews[l.href];
                if (!src) return null;
                return (
                  <Image
                    key={l.href}
                    src={src}
                    alt=""
                    fill
                    sizes="26vw"
                    className={`object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,.45)] transition-[opacity,transform] duration-500 ease-pop motion-reduce:transition-none ${
                      i === active ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-90 opacity-0"
                    }`}
                  />
                );
              })}
          </div>
        </div>
        <div className="mi-fade mt-6 px-4 text-sm leading-relaxed md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-t border-white/25 pt-5">
            <div className="space-y-1">
              {settings.direccion && <p>{settings.direccion}</p>}
              {settings.horario && <p className="text-white/85">{settings.horario}</p>}
              {wa && (
                <p>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-yellow">
                    WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                </p>
              )}
            </div>
            <Socials settings={settings} tone="dark" />
          </div>
        </div>
      </div>
    </nav>
  );
}
