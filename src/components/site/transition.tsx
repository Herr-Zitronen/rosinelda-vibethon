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
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "./motion/smooth-scroll";
import { inkFor, pageMeta } from "./routes";

gsap.registerPlugin(ScrollTrigger);

type NavOpts = { color?: string; label?: string };
type Ctx = { navigate: (href: string, opts?: NavOpts) => void };
const TransitionCtx = createContext<Ctx | null>(null);

// Retraso por columna: cada gota cae a su ritmo.
const LAG = [0.2, 0.75, 0.35, 0.95, 0.1, 0.6, 0.4, 0.85, 0, 0.7, 0.3, 0.9, 0.5, 0.15, 0.8];
const SPREAD = 0.55;
const N = LAG.length - 1;

function edge(p: number, endPad: number): number[] {
  return LAG.map((lag) => {
    const q = Math.min(1, Math.max(0, p * (1 + SPREAD) - lag * SPREAD));
    return q * 100 + (q >= 1 ? endPad : 0);
  });
}
function curve(ys: number[], reverse = false): string {
  const pts = ys.map((y, i) => [(i / N) * 100, y] as const);
  if (reverse) pts.reverse();
  let d = "";
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += `C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  return d;
}
/** a: borde inferior de la cortina (0 arriba -> 1 fuera por abajo); b: borde superior. */
function curtainPath(a: number, b: number): string {
  const bottom = edge(a, 2);
  const top = b <= 0 ? LAG.map(() => -2) : edge(b, 2);
  return `M0 ${top[0]}${curve(top)}L100 ${bottom[N]}${curve(bottom, true)}Z`;
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const pathEl = useRef<SVGPathElement>(null);
  const labelEl = useRef<HTMLDivElement>(null);
  const state = useRef({ a: 0, b: 0 });
  const busy = useRef(false);
  const waiting = useRef(false);
  const failsafe = useRef<number | null>(null);
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const draw = useCallback(() => {
    pathEl.current?.setAttribute("d", curtainPath(state.current.a, state.current.b));
  }, []);

  const finish = useCallback(() => {
    const el = root.current;
    if (el) {
      el.style.visibility = "hidden";
      el.style.pointerEvents = "none";
    }
    state.current.a = 0;
    state.current.b = 0;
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
        gsap.to(labelEl.current, { opacity: 0, y: -30, duration: 0.3, ease: "power2.in" });
        gsap.to(state.current, { b: 1, duration: 0.7, delay: 0.25, ease: "power3.inOut", onUpdate: draw, onComplete: finish });
      }),
    );
  }, [draw, finish]);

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
      pathEl.current!.style.fill = meta.color;
      labelEl.current!.textContent = meta.name;
      labelEl.current!.style.color = inkFor(meta.color);
      gsap.set(labelEl.current, { opacity: 0, y: 30 });
      state.current.a = 0;
      state.current.b = 0;
      draw();
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      lenisRef.current?.stop();
      gsap.to(labelEl.current, { opacity: 1, y: 0, duration: 0.35, delay: 0.3, ease: "power3.out" });
      gsap.to(state.current, {
        a: 1,
        duration: 0.6,
        ease: "power2.in",
        onUpdate: draw,
        onComplete: () => {
          waiting.current = true;
          router.push(href);
          failsafe.current = window.setTimeout(() => waiting.current && reveal(), 8000);
        },
      });
    },
    [draw, reveal, router],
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
      gsap.killTweensOf(state.current);
      if (failsafe.current) window.clearTimeout(failsafe.current);
    },
    [],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90]">
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          <path ref={pathEl} d="M0 -2L100 -2L100 -2L0 -2Z" fill="#7DCBE3" />
        </svg>
        <div ref={labelEl} className="absolute inset-0 grid place-items-center px-4 text-center font-display text-[clamp(3rem,13vw,11rem)] leading-none tracking-[-0.03em] opacity-0" />
      </div>
    </TransitionCtx.Provider>
  );
}

type LinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string; color?: string; label?: string };

/** Link interno con cortina de goteo. Sin proveedor (p. ej. 404) se comporta como un Link normal. */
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
