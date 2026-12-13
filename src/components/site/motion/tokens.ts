/** Única fuente de curvas y duraciones del sitio público (espejo de las variables de globals.css). */
export const EASE = {
  /** Entradas largas: cubic-bezier .22,1,.36,1 (expo.out). */
  expo: [0.22, 1, 0.36, 1],
  /** Microinteracciones y hover (easeOutCubic). */
  soft: [0.215, 0.61, 0.355, 1],
  /** Resorte con un solo rebote suave (discos, stickers). */
  pop: [0.34, 1.45, 0.64, 1],
} as const;

/** Mismas curvas para GSAP. */
export const GSAP_EASE = { expo: "expo.out", soft: "power3.out", pop: "back.out(1.4)" } as const;

/** Duraciones en segundos. */
export const DUR = { micro: 0.2, hover: 0.35, move: 0.6, enter: 0.9, slow: 1.1 } as const;
