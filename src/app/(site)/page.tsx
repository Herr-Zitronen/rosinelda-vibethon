import type { Metadata } from "next";
import art from "@/db/seed-images.json";
import { Explore, EXPLORE_META } from "@/components/site/explore";
import { Favorites } from "@/components/site/favorites";
import { FlavorIndex } from "@/components/site/flavor-index";
import { Hero } from "@/components/site/hero";
import { HeroIntroGate } from "@/components/site/hero-intro-gate";
import { cutoutOf } from "@/components/site/cutout";
import { Marquee } from "@/components/site/marquee";
import { Promos } from "@/components/site/promos";
import { productColor } from "@/components/site/routes";
import { getSiteData } from "@/lib/site-data";
import { parseHorario } from "@/lib/open-hours";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "La Rosinelda · Heladería, frutería y cafetería en Ibarra" } };

const FALLBACK_CUTS = [art["cutout-copa-amor"], art["cutout-copa-rosinelda"], art["cutout-banana-split"], art["cutout-copa-tropical"]];

export default async function Home() {
  const { settings, categories, featured, flavors, promotions, ivaRateBp, fundacion, heladoDelDia } = await getSiteData();
  const allProducts = categories.flatMap((c) => c.products);
  const heroPool = [...featured, ...allProducts].filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i);
  const cuts = heroPool.map(cutoutOf).filter((u): u is string => !!u);
  const favColors: Record<number, string> = {};
  for (const c of categories) for (const p of c.products) favColors[p.id] = productColor(p, c);
  const marqueeWords = flavors.map((f) => f.nombre.replace(/^bolas?\s+de\s+/i, ""));
  const cards = EXPLORE_META.map((m, i) => ({ ...m, text: m.href === "/historia" && fundacion ? `Desde ${fundacion} en Ibarra.` : m.text, image: cuts[(i * 2) % Math.max(cuts.length, 1)] ?? FALLBACK_CUTS[i] }));

  return (
    <>
      <HeroIntroGate />
      <Hero slogan={settings.slogan ?? ""} products={heroPool} ivaRateBp={ivaRateBp} horario={parseHorario(settings.horario)} heladoDelDia={heladoDelDia?.nombre ?? null} />
      <Favorites items={featured} ivaRateBp={ivaRateBp} colors={favColors} />
      <FlavorIndex flavors={flavors} ivaRateBp={ivaRateBp} title="Nuestros sabores" />
      <Explore cards={cards} />
      <Marquee words={marqueeWords} />
      <Promos items={promotions} />
    </>
  );
}
