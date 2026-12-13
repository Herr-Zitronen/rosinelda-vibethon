import { getDb } from "@/db/client";
import art from "@/db/seed-images.json";
import { getPublicData } from "@/server/public";
import { Builder } from "@/components/site/builder";
import { Favorites } from "@/components/site/favorites";
import { Hero } from "@/components/site/hero";
import { History } from "@/components/site/history";
import { Menu } from "@/components/site/menu";
import { Promos } from "@/components/site/promos";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader, type NavLink } from "@/components/site/site-header";
import { Visit } from "@/components/site/visit";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getPublicData(getDb());
  const { settings, categories, featured, promotions, ivaRateBp } = data;
  const nombre = settings.nombre_local ?? "La Rosinelda";

  const byTipo = (t: string) => categories.filter((c) => c.tipo === t).flatMap((c) => c.products);
  const bases = byTipo("cono");
  const flavors = byTipo("sabor");
  const toppings = byTipo("topping");
  const menuCats = categories.filter((c) => c.tipo !== "cono" && c.tipo !== "topping");
  const showBuilder = flavors.length > 0;

  const links: NavLink[] = [
    { href: "#menu", label: "Menú" },
    ...(showBuilder ? [{ href: "#arma", label: "Arma tu helado" }] : []),
    ...(promotions.length ? [{ href: "#promos", label: "Promos" }] : []),
    { href: "#visitanos", label: "Visítanos" },
  ];

  const photos = [...featured, ...menuCats.flatMap((c) => c.products)]
    .filter((p) => p.imagenUrl)
    .filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i)
    .slice(0, 4)
    .map((p) => ({ src: p.imagenUrl!, alt: p.nombre }));

  return (
    <>
      <a href="#contenido" className="sr-only z-[100] rounded-full bg-red px-5 py-3 font-display text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Saltar al contenido
      </a>
      <SiteHeader nombre={nombre} links={links} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero
          slogan={settings.slogan ?? ""}
          nombre={nombre}
          art={{ hero1: art["hero-1"], hero2: art["hero-2"], hero3: art["hero-3"], hero4: art["hero-4"], frutas: art.frutas }}
        />
        <Favorites items={featured} ivaRateBp={ivaRateBp} />
        <Menu categories={menuCats} ivaRateBp={ivaRateBp} />
        {showBuilder && <Builder bases={bases} flavors={flavors} toppings={toppings} ivaRateBp={ivaRateBp} whatsapp={settings.whatsapp} nombre={nombre} />}
        <Promos items={promotions} />
        <History nombre={nombre} direccion={settings.direccion} photos={photos} />
        <Visit settings={settings} />
      </main>
      <SiteFooter settings={settings} links={links} />
    </>
  );
}
