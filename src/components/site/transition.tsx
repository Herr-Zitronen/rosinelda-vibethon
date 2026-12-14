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

type NavOpts = { color?: string; label?: string };
type Ctx = { navigate: (href: string, opts?: NavOpts) => void };
const TransitionCtx = createContext<Ctx | null>(null);

CustomEase.create("tel-io", ".87,0,.13,1");
CustomEase.create("tel-out", ".22,1,.36,1");
CustomEase.create("tel-in", ".64,0,.78,0");

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const panelEl = useRef<HTMLDivElement>(null);
  const nameEl = useRef<HTMLSpanElement>(null);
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
        gsap.to(nameEl.current, { yPercent: -105, duration: 0.38, ease: "tel-in" });
        gsap.to(panelEl.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, delay: 0.16, ease: "tel-io", onComplete: finish });
        if (main) gsap.fromTo(main, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, delay: 0.5, ease: "tel-out", clearProps: "opacity,transform" });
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
      nameEl.current!.textContent = meta.name;
      gsap.set(panelEl.current, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(nameEl.current, { yPercent: 105 });
      gsap.set(lineEl.current, { width: 0 });
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      lenisRef.current?.stop();
      gsap
        .timeline({
          onComplete: () => {
            waiting.current = true;
            router.push(href);
            failsafe.current = window.setTimeout(() => waiting.current && reveal(), 8000);
          },
        })
        .to(panelEl.current, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "tel-io" })
        .to(lineEl.current, { width: "100%", duration: 0.65, ease: "tel-out" }, ">")
        .to(nameEl.current, { yPercent: 0, duration: 0.52, ease: "tel-out" }, "<");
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
      gsap.killTweensOf([panelEl.current, nameEl.current, lineEl.current]);
      if (failsafe.current) window.clearTimeout(failsafe.current);
    },
    [],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90]">
        <div ref={panelEl} className="absolute inset-0 grid place-items-center bg-ink px-4 text-center text-white" style={{ clipPath: "inset(100% 0% 0% 0%)" }}>
          <div className="overflow-hidden">
            <span ref={nameEl} className="block font-display text-[clamp(3.5rem,9vw,9.5rem)] font-bold leading-[.95]" />
          </div>
          <div ref={lineEl} className="absolute bottom-0 left-0 h-1 w-0 bg-yellow" />
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}

type LinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string; color?: string; label?: string };

/** Link interno con el telón de transición. Sin proveedor (p. ej. 404) se comporta como un Link normal. */
export function TransitionLink({ href, color, label, onClick, ...rest }: LinkProps) {
  const ctx = useContext(TransitionCtx);
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !ctx) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== "_self") return;
    if (!href.startsWith("/") || href.startsWith("//")) return;
    e.preventDefault();
    ctx.navigate(href, { color, label });
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
