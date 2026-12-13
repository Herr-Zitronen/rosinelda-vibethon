"use client";
import { useSyncExternalStore } from "react";

function useMedia(query: string, server: boolean) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

/** Preferencia del sistema "reducir movimiento". */
export function useIsReducedMotion() {
  return useMedia("(prefers-reduced-motion: reduce)", false);
}
/** Puntero preciso (mouse/trackpad), para efectos hover como inclinación 3D. */
export function useFinePointer() {
  return useMedia("(pointer: fine)", false);
}
/** Escritorio ancho: habilita escenas fijadas. */
export function useIsDesktop() {
  return useMedia("(min-width: 861px)", true);
}
