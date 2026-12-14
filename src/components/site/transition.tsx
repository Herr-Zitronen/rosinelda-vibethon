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

gsap.registerPlugin(ScrollTrigger);

type NavOpts = { color?: string; label?: string; cutout?: string };
type Ctx = { navigate: (href: string, opts?: NavOpts) => void };
const TransitionCtx = createContext<Ctx | null>(null);

const MAX_BLUR = 14;

/** Niebla: el contenido actual se desenfoca bajo un velo claro y el nuevo se revela desde el mismo desenfoque. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const fogEl = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const waiting = useRef(false);
  const failsafe = useRef<number | null>(null);
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const setBlur = useCallback((px: number) => {
    const el = fogEl.current;
    if (!el) return;
    const value = `blur(${px.toFixed(2)}px)`;
    el.style.backdropFilter = value;
    el.style.setProperty("-webkit-backdrop-filter", value);
  }, []);

  const finish = useCallback(() => {
    const el = root.current;
    if (el) {
      el.style.visibility = "hidden";
      el.style.pointerEvents = "none";
    }
    setBlur(0);
    busy.current = false;
    waiting.current = false;
    lenisRef.current?.start();
  }, [setBlur]);

  const reveal = useCallback(() => {
    if (failsafe.current) window.clearTimeout(failsafe.current);
    waiting.current = false;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const main = document.getElementById("contenido");
        const shell = document.getElementById("page-shell");
        if (shell) gsap.set(shell, { clearProps: "transform,transformOrigin,willChange" });

        const blur = { v: MAX_BLUR };
        const tl = gsap.timeline({ onComplete: finish });
        tl.to(fogEl.current, { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 0).to(
          blur,
          { v: 0, duration: 0.6, ease: "sine.inOut", onUpdate: () => setBlur(blur.v) },
          0,
        );
        if (main) {
          tl.fromTo(
            main,
            { opacity: 0, y: 18, filter: `blur(${MAX_BLUR}px)` },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.7,
              ease: "power2.out",
              clearProps: "transform,opacity,filter",
            },
            0.15,
          );
        }
      }),
    );
  }, [finish, setBlur]);

  const navigate = useCallback(
    (href: string) => {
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
      const el = root.current!;
      gsap.set(fogEl.current, { opacity: 0 });
      setBlur(0);
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      lenisRef.current?.stop();

      const blur = { v: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          waiting.current = true;
          router.push(href);
          failsafe.current = window.setTimeout(() => waiting.current && reveal(), 8000);
        },
      });
      tl.to(fogEl.current, { opacity: 1, duration: 0.55, ease: "sine.inOut" }, 0).to(
        blur,
        { v: MAX_BLUR, duration: 0.55, ease: "sine.inOut", onUpdate: () => setBlur(blur.v) },
        0,
      );
    },
    [reveal, router, setBlur],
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
      gsap.killTweensOf(fogEl.current);
      if (failsafe.current) window.clearTimeout(failsafe.current);
    },
    [],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90] overflow-hidden">
        <div ref={fogEl} className="absolute inset-0 bg-white/55 opacity-0" />
      </div>
    </TransitionCtx.Provider>
  );
}

type LinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string; color?: string; label?: string; cutout?: string };

/** Link interno con la transición de niebla. Sin proveedor (p. ej. 404) se comporta como un Link normal. */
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
