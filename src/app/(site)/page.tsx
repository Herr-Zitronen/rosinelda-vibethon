import type { Metadata } from "next";
import Image from "next/image";
import { Favorites } from "@/components/site/favorites";
import { FlavorIndex } from "@/components/site/flavor-index";
import { Hero } from "@/components/site/hero";
import { HeroIntroGate } from "@/components/site/hero-intro-gate";
import { cutoutOf } from "@/components/site/cutout";
import { ButtonLink } from "@/components/site/button";
import { CONTAINER, SECTION_Y } from "@/components/site/layout";
import { RotatingWord } from "@/components/site/rotating-word";
import { Promos } from "@/components/site/promos";
import { productColor } from "@/components/site/routes";
import { Vitrina } from "@/components/site/vitrina";
import { getSiteData } from "@/lib/site-data";
import { parseHorario } from "@/lib/open-hours";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "La Rosinelda · Heladería, frutería y cafetería en Ibarra" } };

export default async function Home() {
  const { settings, categories, featured, flavors, promotions, ivaRateBp, heladoDelDia } = await getSiteData();
  const allProducts = categories.flatMap((c) => c.products);
  const heroPool = [...featured, ...allProducts].filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i);
  const favColors: Record<number, string> = {};
  for (const c of categories) for (const p of c.products) favColors[p.id] = productColor(p, c);
  const heladoProduct = heladoDelDia ? (flavors.find((f) => f.id === heladoDelDia.id) ?? null) : null;
  const ctaCut = heroPool.map(cutoutOf).find((u): u is string => !!u) ?? null;

  return (
    <>
      <HeroIntroGate />
      <Hero slogan={settings.slogan ?? ""} products={heroPool} ivaRateBp={ivaRateBp} />
      <Favorites items={featured} ivaRateBp={ivaRateBp} colors={favColors} />
      <Vitrina heladoDelDia={heladoProduct} flavors={flavors} horario={parseHorario(settings.horario)} fallbackCut={heroPool.map(cutoutOf).filter(Boolean)[1] ?? ctaCut} />
      <FlavorIndex id="sabores" flavors={flavors} ivaRateBp={ivaRateBp} title="Nuestros sabores" />
      <Promos items={promotions} />
      <section aria-labelledby="cta-pedido" className={`bg-brown text-white ${SECTION_Y}`}>
        <div className={`${CONTAINER} grid items-center gap-10 md:grid-cols-2`}>
          <div>
            <h2 id="cta-pedido" className="font-display text-h2">
              <span className="sr-only">Arma tu pedido de copas, frutas, café o helado</span>
              <span aria-hidden>
                Arma tu pedido de <RotatingWord words={["copas", "frutas", "café", "helado"]} />
              </span>
            </h2>
            <p className="mt-4 max-w-md text-body">Elige tus sabores y retíralo en la heladería.</p>
            <ButtonLink href="/pedido" variant="light" className="mt-8">Hacer pedido</ButtonLink>
          </div>
          <div className="relative aspect-[5/4] border-2 border-ink bg-sky shadow-[4px_4px_0_#2A1608]">
            {ctaCut && <Image src={ctaCut} alt="" fill sizes="(min-width:768px) 560px, 100vw" className="object-contain p-6 drop-shadow-[0_14px_14px_rgba(97,52,14,.25)]" />}
          </div>
        </div>
      </section>
    </>
  );
}
