import type { Metadata } from "next";
import { Favorites } from "@/components/site/favorites";
import { Marquee } from "@/components/site/marquee";
import { Hero } from "@/components/site/hero";
import { HeroIntroGate } from "@/components/site/hero-intro-gate";
import { cutoutOf } from "@/components/site/cutout";
import { CtaOrder } from "@/components/site/cta-order";
import { priceLabel } from "@/components/site/price";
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

  const ticketLines = (featured.length ? featured : allProducts).slice(0, 4).map((p) => ({ nombre: p.nombre, precio: priceLabel(p.precioCents, ivaRateBp) }));

  return (
    <>
      <HeroIntroGate />
      <Hero slogan={settings.slogan ?? ""} products={heroPool} ivaRateBp={ivaRateBp} />
      <Favorites items={featured} ivaRateBp={ivaRateBp} colors={favColors} />
      <Vitrina heladoDelDia={heladoProduct} flavors={flavors} horario={parseHorario(settings.horario)} fallbackCut={heroPool.map(cutoutOf).filter(Boolean)[1] ?? ctaCut} />
      <Marquee words={flavors.map((f) => f.nombre.replace(/^bolas?\s+de\s+/i, ""))} cutouts={heroPool.map(cutoutOf).filter((u): u is string => !!u).slice(0, 6)} />
      <Promos items={promotions} />
      <CtaOrder cut={ctaCut} lines={ticketLines} />
    </>
  );
}
