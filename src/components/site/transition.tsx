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
  useState,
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

const DEFAULT_VEIL_COLOR = "#FAF5EE";
const FAILSAFE_MS = 3500;

/** Cortina de marca: velo cálido (o color de categoría) con micro-preview opcional y navegación en paralelo. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const curtainEl = useRef<HTMLDivElement>(null);
  const previewEl = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const waiting = useRef(false);
  const failsafe = useRef<number | null>(null);
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const [preview, setPreview] = useState<NavOpts>({ color: DEFAULT_VEIL_COLOR });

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
        if (previewEl.current) {
          tl.to(previewEl.current, { opacity: 0, y: -12, duration: 0.2, ease: "power2.in" }, 0);
        }
        tl.to(
          curtainEl.current,
          { yPercent: -100, duration: 0.42, ease: "power3.inOut" },
          0.06,
        );
        if (main) {
          tl.fromTo(
            main,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power2.out",
              clearProps: "transform,opacity",
              onComplete: () => {
                main.focus({ preventScroll: true });
              },
            },
            0.14,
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
      waiting.current = true;
      setPreview({
        color: opts?.color || DEFAULT_VEIL_COLOR,
        label: opts?.label,
        cutout: opts?.cutout,
      });

      const el = root.current!;
      gsap.set(curtainEl.current, { yPercent: 100 });
      if (previewEl.current) gsap.set(previewEl.current, { opacity: 0, y: 14 });
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      lenisRef.current?.stop();

      // Navegación en paralelo mientras entra la cortina.
      router.push(href);
      failsafe.current = window.setTimeout(() => waiting.current && reveal(), FAILSAFE_MS);

      const tl = gsap.timeline();
      tl.to(curtainEl.current, { yPercent: 0, duration: 0.3, ease: "power3.out" }, 0);
      if (previewEl.current) {
        tl.to(previewEl.current, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }, 0.08);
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
      gsap.killTweensOf(curtainEl.current);
      gsap.killTweensOf(previewEl.current);
      if (failsafe.current) window.clearTimeout(failsafe.current);
    },
    [],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[90] overflow-hidden">
        <div
          ref={curtainEl}
          style={{ backgroundColor: preview.color ?? DEFAULT_VEIL_COLOR }}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {(preview.cutout || preview.label) && (
            <div ref={previewEl} className="flex flex-col items-center gap-4 px-6 text-center opacity-0">
              {preview.cutout && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview.cutout}
                  alt=""
                  className="h-28 w-28 object-contain drop-shadow-[0_14px_24px_rgba(54,39,30,0.18)] md:h-36 md:w-36"
                />
              )}
              {preview.label && (
                <span className="font-display text-2xl tracking-tight text-ink md:text-3xl">
                  {preview.label}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}

type LinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string; color?: string; label?: string; cutout?: string };

/** Link interno con transición de cortina de marca. Sin proveedor (p. ej. 404) se comporta como un Link normal. */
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
