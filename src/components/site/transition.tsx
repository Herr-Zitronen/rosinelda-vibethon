"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "./motion/smooth-scroll";
import { pageMeta } from "./routes";

gsap.registerPlugin(ScrollTrigger, CustomEase);

type NavOpts = { color?: string; label?: string; cutout?: string };
type Ctx = { navigate: (href: string, opts?: NavOpts) => void };
const TransitionCtx = createContext<Ctx | null>(null);

CustomEase.create("tel-io", ".87,0,.13,1");
CustomEase.create("tel-out", ".22,1,.36,1");
CustomEase.create("tel-in", ".64,0,.78,0");

/** Pendiente del borde de ataque (en % de alto) para el aspecto líquido (~3°). */
const SLANT = 6;
const enterClip = (t: number) => `polygon(0% ${t + SLANT * Math.min(t / 100, 1)}%, 100% ${t}%, 100% 100%, 0% 100%)`;
const exitClip = (b: number) => `polygon(0% 0%, 100% 0%, 100% ${b}%, 0% ${b + SLANT * Math.max(Math.min(b / 100, 1), 0)}%)`;
const HIDDEN = "polygon(0% 106%, 100% 100%, 100% 100%, 0% 100%)";

function setChars(el: HTMLElement, text: string) {
  el.replaceChildren(
    ...Array.from(text).map((ch) => {
      const mask = document.createElement("span");
      mask.className = "tel-mask inline-block overflow-hidden align-bottom";
      const c = document.createElement("span");
      c.className = "tel-char inline-block";
      c.textContent = ch === " " ? "\u00a0" : ch;
      mask.appendChild(c);
      return mask;
    }),
  );
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const accentEl = useRef<HTMLDivElement>(null);
  const inkEl = useRef<HTMLDivElement>(null);
  const nameEl = useRef<HTMLSpanElement>(null);
  const cutEl = useRef<HTMLImageElement>(null);
  const lineEl = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const waiting = useRef(false);
  const failsafe = useRef<number | null>(null);
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const finish = useCallback(() => {
    const el = root.current;
    if (el) {
      el.style.visibility = "hidden";
      el.style.pointerEvents = "none";
    }
    busy.current = false;
    waiting.current = false;
    lenisRef.current?.start();
  }, []);

  const reveal = useCallback(() => {
    if (failsafe.current) window.clearTimeout(failsafe.current);
    waiting.current = false;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const main = document.getElementById("contenido");
        const chars = nameEl.current?.querySelectorAll(".tel-char") ?? [];
        const ink = { b: 100 };
        const accent = { b: 100 };
        gsap.to(chars, { yPercent: -110, duration: 0.3, ease: "tel-in", stagger: 0.012 });
        gsap.to(cutEl.current, { scale: 0.7, opacity: 0, duration: 0.25, ease: "tel-in" });
        gsap.to(ink, { b: -SLANT, duration: 0.5, delay: 0.1, ease: "tel-io", onUpdate: () => { if (inkEl.current) inkEl.current.style.clipPath = exitClip(ink.b); } });
        gsap.to(accent, {
          b: -SLANT,
          duration: 0.5,
          delay: 0.18,
          ease: "tel-io",
          onUpdate: () => { if (accentEl.current) accentEl.current.style.clipPath = exitClip(accent.b); },
          onComplete: finish,
        });
        if (main) {
          gsap.fromTo(
            main,
            { clipPath: "inset(6% 0 0 0)", y: 24 },
            { clipPath: "inset(0% 0 0 0)", y: 0, duration: 0.7, delay: 0.3, ease: "tel-out", clearProps: "clipPath,transform" },
          );
        }
      }),
    );
  }, [finish]);

  const navigate = useCallback(
    (href: string, opts?: NavOpts) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        router.push(href);
        return;
      }
      if (reduce || busy.current || url.pathname === window.location.pathname) {
        router.push(href);
        return;
      }
      busy.current = true;
      const meta = pageMeta(href, opts);
      const el = root.current!;
      setChars(nameEl.current!, meta.name);
      const chars = nameEl.current!.querySelectorAll(".tel-char");
      const cut = cutEl.current!;
      if (opts?.cutout) {
        cut.src = opts.cutout;
        cut.style.display = "block";
      } else {
        cut.removeAttribute("src");
        cut.style.display = "none";
      }
      accentEl.current!.style.background = meta.color;
      accentEl.current!.style.clipPath = HIDDEN;
      inkEl.current!.style.clipPath = HIDDEN;
      gsap.set(chars, { yPercent: 110 });
      gsap.set(cut, { scale: 0.5, opacity: 0, rotate: -6 });
      gsap.set(lineEl.current, { width: 0 });
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      lenisRef.current?.stop();
      const accent = { t: 100 };
      const ink = { t: 100 };
      gsap
        .timeline({
          onComplete: () => {
            waiting.current = true;
            router.push(href);
            failsafe.current = window.setTimeout(() => waiting.current && reveal(), 8000);
          },
        })
        .to(accent, { t: 0, duration: 0.45, ease: "tel-io", onUpdate: () => { if (accentEl.current) accentEl.current.style.clipPath = enterClip(accent.t); } }, 0)
        .to(ink, { t: 0, duration: 0.45, ease: "tel-io", onUpdate: () => { if (inkEl.current) inkEl.current.style.clipPath = enterClip(ink.t); } }, 0.09)
        .to(chars, { yPercent: 0, duration: 0.45, ease: "tel-out", stagger: 0.018 }, 0.34)
        .to(cut, { scale: 1, opacity: 1, rotate: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.4)
        .to(lineEl.current, { width: "100%", duration: 0.45, ease: "tel-out" }, 0.34);
    },
    [reveal, router],
  );

  useEffect(() => {
    if (waiting.current) reveal();
    else {
      const id = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(id);
    }
  }, [pathname, reveal]);

  useEffect(
    () => () => {
      gsap.killTweensOf([nameEl.current, cutEl.current, lineEl.current]);
      if (failsafe.current) window.clearTimeout(failsafe.current);
    },
    [],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90]">
        <div ref={accentEl} className="absolute inset-0" style={{ clipPath: HIDDEN }} />
        <div ref={inkEl} className="absolute inset-0 grid place-items-center bg-ink px-4 text-center text-white" style={{ clipPath: HIDDEN }}>
          <div className="flex items-center justify-center gap-[clamp(1rem,3vw,3rem)]">
            <span ref={nameEl} className="block font-display text-[clamp(3.5rem,9vw,9.5rem)] font-bold leading-[1.02]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={cutEl} alt="" className="hidden h-[clamp(5rem,16vw,14rem)] w-auto object-contain" />
          </div>
          <div ref={lineEl} className="absolute bottom-0 left-0 h-1 w-0 bg-yellow" />
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}

type LinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string; color?: string; label?: string; cutout?: string };

/** Link interno con el telón de transición. Sin proveedor (p. ej. 404) se comporta como un Link normal. */
export function TransitionLink({ href, color, label, cutout, onClick, ...rest }: LinkProps) {
  const ctx = useContext(TransitionCtx);
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !ctx) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== "_self") return;
    if (!href.startsWith("/") || href.startsWith("//")) return;
    e.preventDefault();
    const dom = e.currentTarget.dataset.cutout ?? e.currentTarget.querySelector<HTMLElement>("[data-cutout]")?.dataset.cutout;
    ctx.navigate(href, { color, label, cutout: cutout ?? dom });
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
