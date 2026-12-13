import { SmoothScroll } from "@/components/site/motion/smooth-scroll";
import { NAV_LINKS } from "@/components/site/routes";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { TransitionProvider } from "@/components/site/transition";
import { cutoutOf } from "@/components/site/cutout";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, categories, featured } = await getSiteData();
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const all = categories.flatMap((c) => c.products);
  const pick = [...featured, ...all].find((p) => cutoutOf(p));
  const featuredCut = pick ? { src: cutoutOf(pick)!, alt: pick.nombre } : null;

  return (
    <>
      <SmoothScroll>
        <TransitionProvider>
          <a href="#contenido" className="sr-only z-[100] rounded-full bg-red px-5 py-3 font-display text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Saltar al contenido
          </a>
          <SiteHeader nombre={nombre} settings={settings} featured={featuredCut} />
          <main id="contenido" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter settings={settings} links={NAV_LINKS} />
        </TransitionProvider>
      </SmoothScroll>
    </>
  );
}
