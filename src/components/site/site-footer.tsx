"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Socials } from "./socials";
import type { NavLink } from "./routes";
import { TransitionLink } from "./transition";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function SiteFooter({ settings, links }: { settings: Record<string, string>; links: NavLink[] }) {
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".footer-drip path", {
          scaleY: 0.2,
          transformOrigin: "top",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 60%", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative bg-brown pt-[clamp(88px,9vw,130px)] text-[#FFF8EC]">
      <svg className="footer-drip absolute -top-px left-0 block h-[clamp(44px,6vw,80px)] w-full" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path className="fill-bg" style={{ transformBox: "fill-box" }} d="M0 0h1440v30c-50 0-60 16-66 40-4 12-24 12-26 0-6-30-16-40-70-40H900c-40 0-50 10-56 30-4 14-24 14-26 0-6-22-18-30-60-30H420c-40 0-50 14-56 36-4 14-26 14-28 0-6-26-18-36-64-36H0z" />
      </svg>
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 pb-12 sm:px-[5vw] min-[1300px]:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <span className="grid size-28 place-items-center rounded-full bg-white p-3 shadow-lg">
            <Image src="/brand/rosinelda-logo.svg" alt={nombre} width={80} height={83} style={{ height: "auto" }} />
          </span>
          {settings.slogan && <p className="mt-5 max-w-[26ch] font-display text-2xl leading-tight text-yellow">{settings.slogan}</p>}
        </div>
        <nav aria-label="Pie de página">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <TransitionLink href={l.href} className="inline-flex min-h-11 items-center font-display text-lg text-white/90 transition hover:text-yellow">{l.label}</TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-4">
          {settings.direccion && <p className="text-[17px] leading-[1.6] text-white/90">{settings.direccion}</p>}
          <Socials settings={settings} tone="dark" />
        </div>
      </div>
      <div className="border-t border-white/15 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-white/80 sm:px-[5vw] min-[1300px]:px-6">
          <p>© {new Date().getFullYear()} {nombre} · Ibarra, Ecuador · Desde 1988</p>
          <Link href="/login" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-yellow">Acceso personal</Link>
        </div>
      </div>
    </footer>
  );
}
