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

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const scrimEl = useRef<HTMLDivElement>(null);
  const sheetEl = useRef<HTMLDivElement>(null);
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
        const shell = document.getElementById("page-shell");
        if (shell) gsap.set(shell, { clearProps: "transform,transformOrigin,willChange" });
        const tl = gsap.timeline({ onComplete: finish });
        tl.to(nameEl.current, { y: -12, opacity: 0, duration: 0.25, ease: "tel-out" }, 0)
          .to(lineEl.current, { opacity: 0, duration: 0.2 }, 0)
          .to(scrimEl.current, { opacity: 0, duration: 0.2 }, 0)
          .to(sheetEl.current, { borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 0.3, ease: "tel-out" }, 0.2)
          .to(sheetEl.current, { opacity: 0, duration: 0.35, ease: "power1.out" }, 0.25);
        if (main) {
          gsap.fromTo(main, { y: 16 }, { y: 0, duration: 0.6, delay: 0.2, ease: "tel-out", clearProps: "transform" });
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
      const shell = document.getElementById("page-shell");
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const radius = wide ? 48 : 32;
      nameEl.current!.textContent = meta.name;
      gsap.set(scrimEl.current, { opacity: 0 });
      gsap.set(sheetEl.current, { yPercent: 100, opacity: 1, borderTopLeftRadius: radius, borderTopRightRadius: radius });
      gsap.set(nameEl.current, { yPercent: 100, y: 0, opacity: 1 });
      gsap.set(lineEl.current, { scaleX: 0, opacity: 1 });
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      lenisRef.current?.stop();
      const tl = gsap.timeline({
        onComplete: () => {
          waiting.current = true;
          router.push(href);
          failsafe.current = window.setTimeout(() => waiting.current && reveal(), 8000);
        },
      });
      tl.to(scrimEl.current, { opacity: 0.55, duration: 0.65, ease: "tel-io" }, 0)
        .to(sheetEl.current, { yPercent: 0, duration: 0.65, ease: "tel-io" }, 0)
        .to(nameEl.current, { yPercent: 0, duration: 0.45, ease: "tel-out" }, 0.25)
        .to(lineEl.current, { scaleX: 1, duration: 0.45, ease: "tel-out" }, 0.35);
      if (shell) {
        tl.to(shell, { scale: 0.965, y: -24, transformOrigin: "center top", duration: 0.65, ease: "tel-io" }, 0);
      }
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
      gsap.killTweensOf([scrimEl.current, sheetEl.current, nameEl.current, lineEl.current]);
      if (failsafe.current) window.clearTimeout(failsafe.current);
    },
    [],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90] overflow-hidden">
        <div ref={scrimEl} className="absolute inset-0 bg-ink opacity-0" />
        <div
          ref={sheetEl}
          className="absolute inset-0 grid place-items-center rounded-t-[32px] bg-white px-4 text-center text-ink shadow-[0_-24px_80px_rgba(42,22,8,0.35)] md:rounded-t-[48px]"
          style={{ transform: "translateY(100%)" }}
        >
          <div className="flex flex-col items-center gap-4">
            <span className="block overflow-hidden pb-2">
              <span ref={nameEl} className="block font-display text-[clamp(2rem,5vw,3.75rem)] font-bold leading-[1.1]" />
            </span>
            <div ref={lineEl} className="h-0.5 w-24 origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
          </div>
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
