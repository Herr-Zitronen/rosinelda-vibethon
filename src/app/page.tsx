import { getDb } from "@/db/client";
import art from "@/db/seed-images.json";
import { getPublicData } from "@/server/public";
import { Builder } from "@/components/site/builder";
import { Drip } from "@/components/site/drip";
import { Favorites } from "@/components/site/favorites";
import { flavorTheme } from "@/components/site/flavor-theme";
import { FlavorsPinned } from "@/components/site/flavors-pinned";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { Menu } from "@/components/site/menu";
import { SmoothScroll } from "@/components/site/motion/smooth-scroll";
import { Promos } from "@/components/site/promos";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader, type NavLink } from "@/components/site/site-header";
import { StoryGallery } from "@/components/site/story-gallery";
import { Visit } from "@/components/site/visit";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getPublicData(getDb());
  const { settings, categories, featured, promotions, ivaRateBp } = data;
  const allProducts = categories.flatMap((c) => c.products);
  const nombre = settings.nombre_local ?? "La Rosinelda";

  const byTipo = (t: string) => categories.filter((c) => c.tipo === t).flatMap((c) => c.products);
  const bases = byTipo("cono");
  const flavors = byTipo("sabor");
  const toppings = byTipo("topping");
  const menuCats = categories.filter((c) => c.tipo !== "cono" && c.tipo !== "topping");
  const showBuilder = flavors.length > 0;

  const links: NavLink[] = [
    { href: "#menu", label: "Menú" },
    ...(showBuilder ? [{ href: "#arma-tu-helado", label: "Arma tu helado" }] : []),
    ...(promotions.length ? [{ href: "#promos", label: "Promos" }] : []),
    { href: "#visitanos", label: "Visítanos" },
  ];

  const heroPool = [...featured, ...allProducts].filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i);
  const firstFlavor = flavors[0] ? flavorTheme(flavors[0].nombre, 0).bg : "#BB1F34";

  return (
    <SmoothScroll>
      <a href="#contenido" className="sr-only z-[100] rounded-full bg-red px-5 py-3 font-display text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Saltar al contenido
      </a>
      <SiteHeader nombre={nombre} links={links} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero slogan={settings.slogan ?? ""} products={heroPool} ivaRateBp={ivaRateBp} texture={art.frutas} />
        <Drip from="#7DCBE3" to={firstFlavor} />
        <FlavorsPinned flavors={flavors} ivaRateBp={ivaRateBp} />
        <StoryGallery products={allProducts} settings={settings} />
        <Favorites items={featured} ivaRateBp={ivaRateBp} />
        <Menu categories={menuCats} ivaRateBp={ivaRateBp} />
        {showBuilder && <Builder bases={bases} flavors={flavors} toppings={toppings} ivaRateBp={ivaRateBp} whatsapp={settings.whatsapp} nombre={nombre} />}
        <Marquee />
        <Promos items={promotions} />
        <Visit settings={settings} />
      </main>
      <SiteFooter settings={settings} links={links} />
    </SmoothScroll>
  );
}
