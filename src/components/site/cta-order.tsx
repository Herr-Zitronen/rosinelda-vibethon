"use client";
import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ButtonLink } from "./button";
import { CONTAINER, SECTION_Y } from "./layout";
import { RotatingWord } from "./rotating-word";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type TicketLine = { nombre: string; precio: string };

/** Cierre de la home: campo celeste con profundidad, recorte que rompe el marco y tickets de muestra con datos reales. */
export function CtaOrder({ cut, lines }: { cut: string | null; lines: TicketLine[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(el);
      const trig = { trigger: el, start: "top 70%", once: true };
      gsap.fromTo(q("[data-frame]"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(-40% -10% -10% -10%)", duration: 0.9, ease: "power3.out", scrollTrigger: trig });
      gsap.fromTo(q("[data-rise]"), { yPercent: 28, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, delay: 0.25, ease: "back.out(1.6)", scrollTrigger: trig });
      gsap.fromTo(q("[data-ticket]"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, delay: 0.4, stagger: 0.12, ease: "power3.out", scrollTrigger: trig });
      gsap.fromTo(q("[data-word-bg]"), { xPercent: 6 }, { xPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 } });
      q("[data-par]").forEach((s, i) => {
        gsap.fromTo(s, { y: i % 2 ? 12 : -12 }, { y: i % 2 ? -12 : 12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="cta-pedido" className={`relative isolate overflow-hidden bg-sky text-brown ${SECTION_Y}`}>
      <div aria-hidden className="bg-halftone absolute inset-0 -z-10 opacity-[.08] [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]" />
      <div aria-hidden className="bg-glow absolute inset-0 -z-10 [--gx:72%] [--gy:45%] [--glow:rgba(255,255,255,.7)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden">
        <p data-word-bg className="stroke-type whitespace-nowrap font-display font-bold leading-none text-[clamp(8rem,26vw,24rem)]">PEDIDO PEDIDO</p>
      </div>

      <div className={`${CONTAINER} grid items-center gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]`}>
        <div className="relative border-2 border-ink bg-ink p-7 text-white shadow-[6px_6px_0_#61340E] sm:p-10">
          <h2 id="cta-pedido" className="font-display text-h2">
            <span className="sr-only">Arma tu pedido de copas, frutas, café o helado</span>
            <span aria-hidden>
              Arma tu pedido de <RotatingWord words={["copas", "frutas", "café", "helado"]} />
            </span>
          </h2>
          <p className="mt-4 max-w-md text-body text-white/85">Elige tus sabores y retíralo en la heladería.</p>
          <ButtonLink href="/pedido" variant="light" className="mt-8">Hacer pedido</ButtonLink>
          <ul className="mt-8 flex flex-wrap gap-3">
            {["Por WhatsApp", "Retiro en el local"].map((t, i) => (
              <li key={t} data-par className={`bg-yellow px-3 py-1.5 font-display text-label font-bold uppercase tracking-wide text-brown ${i ? "rotate-2" : "-rotate-2"}`}>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md pt-16">
          {lines.length > 0 &&
            [-4, 3].map((deg, k) => (
              <div
                key={deg}
                data-ticket
                aria-hidden
                style={{ rotate: `${deg}deg` }}
                className={`absolute inset-x-6 top-10 bottom-[-18px] border-2 border-ink bg-white p-4 pt-24 shadow-[4px_4px_0_#2A1608] ${k ? "translate-x-4" : "-translate-x-3"}`}
              >
                <div className="border-t-2 border-dashed border-brown/40 pt-3">
                  {lines.slice(k * 2, k * 2 + 2).map((l) => (
                    <p key={l.nombre} className="flex justify-between gap-3 font-display text-label uppercase text-brown">
                      <span className="truncate">{l.nombre}</span>
                      <span>{l.precio}</span>
                    </p>
                  ))}
                </div>
              </div>
            ))}
          <div data-frame className="relative aspect-[5/4] border-2 border-ink bg-beige shadow-[6px_6px_0_#2A1608]">
            {cut && (
              <div data-rise className="absolute inset-x-[8%] -top-16 bottom-3">
                <Image src={cut} alt="" fill sizes="(min-width:768px) 460px, 90vw" className="object-contain drop-shadow-[0_18px_16px_rgba(42,22,8,.4)]" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
