"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useIsReducedMotion } from "./hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Encabezado con revelado por líneas (máscara). Cada línea se pasa en `lines`;
 * el texto real queda en el DOM (lectores de pantalla lo leen completo).
 */
export function SplitReveal({
  lines,
  as: Tag = "h2",
  className,
  id,
  trigger = true,
  children,
}: {
  lines: string[];
  as?: ElementType;
  className?: string;
  id?: string;
  /** false: no dispara por scroll (el padre anima `.split-line > span`). */
  trigger?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useIsReducedMotion();

  useGSAP(
    () => {
      if (reduce || !trigger || !ref.current) return;
      gsap.from(ref.current.querySelectorAll(".split-line > span"), {
        yPercent: 110,
        duration: 1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
      });
    },
    { scope: ref, dependencies: [reduce, trigger] },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block">
          <span className="split-line block overflow-hidden pb-[0.08em]">
            <span className="block will-change-transform">{l}</span>
          </span>
          {i < lines.length - 1 ? " " : null}
        </span>
      ))}
      {children}
    </Tag>
  );
}
