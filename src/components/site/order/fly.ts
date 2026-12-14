import gsap from "gsap";
import { DUR, GSAP_EASE } from "../motion/tokens";

function visibleTarget(): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>("[data-order-target]"));
  return all.find((el) => el.getBoundingClientRect().width > 0) ?? null;
}

/** El badge "Pedir" rebota (1 → 1.35 → 1). */
export function bumpOrderBadge() {
  const t = visibleTarget();
  if (!t) return;
  gsap.killTweensOf(t);
  gsap
    .timeline()
    .to(t, { scale: 1.35, duration: 0.14, ease: "power2.out" })
    .to(t, { scale: 1, duration: 0.5, ease: GSAP_EASE.pop });
}

/**
 * Un clon del recorte (o un cuadrado marrón) vuela en arco desde `from` hasta el badge "Pedir" del
 * encabezado (data-order-target) y al llegar el badge rebota. Solo anima transform y opacity.
 */
export function flyToOrder(from: HTMLElement) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  window.dispatchEvent(new Event("header:show"));
  const src = from.closest("li, dialog, article, figure")?.querySelector<HTMLImageElement>("img");
  const r = from.getBoundingClientRect();
  const size = src ? 64 : 22;
  const ghost = document.createElement(src ? "img" : "div");
  ghost.setAttribute("aria-hidden", "true");
  if (ghost instanceof HTMLImageElement && src) {
    ghost.src = src.currentSrc || src.src;
    ghost.alt = "";
    ghost.style.objectFit = "contain";
  } else {
    ghost.style.background = "var(--color-brown)";
  }
  Object.assign(ghost.style, {
    position: "fixed", left: "0", top: "0", width: `${size}px`, height: `${size}px`,
    zIndex: "9999", pointerEvents: "none", willChange: "transform, opacity",
  });
  document.body.appendChild(ghost);

  const sx = r.left + r.width / 2;
  const sy = r.top + r.height / 2;
  const p = { t: 0 };
  const done = () => {
    ghost.remove();
    bumpOrderBadge();
  };
  gsap.to(p, {
    t: 1,
    duration: DUR.move + 0.05,
    ease: GSAP_EASE.expo,
    onUpdate: () => {
      const tgt = visibleTarget()?.getBoundingClientRect();
      const ex = tgt ? tgt.left + tgt.width / 2 : sx;
      const ey = tgt ? tgt.top + tgt.height / 2 : 0;
      const cx = (sx + ex) / 2;
      const cy = Math.min(sy, ey) - 90; // punto de control: el arco sube
      const u = 1 - p.t;
      const x = u * u * sx + 2 * u * p.t * cx + p.t * p.t * ex;
      const y = u * u * sy + 2 * u * p.t * cy + p.t * p.t * ey;
      const s = 1 - 0.65 * p.t;
      gsap.set(ghost, { x: x - size / 2, y: y - size / 2, scale: s, opacity: p.t > 0.85 ? (1 - p.t) / 0.15 : 1 });
    },
    onComplete: done,
    onInterrupt: () => ghost.remove(),
  });
}
