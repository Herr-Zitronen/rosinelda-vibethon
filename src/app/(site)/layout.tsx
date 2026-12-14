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
  // Vista previa del índice del menú: un recorte por enlace, tomado de la BD (destacados y primer producto de cada categoría).
  const pool: { src: string; tipo?: string }[] = [];
  const seen = new Set<string>();
  const add = (p: Parameters<typeof cutoutOf>[0], tipo?: string) => {
    const src = cutoutOf(p);
    if (src && !seen.has(src)) {
      seen.add(src);
      pool.push({ src, tipo });
    }
  };
  featured.forEach((p) => add(p));
  categories.forEach((c) => c.products.slice(0, 2).forEach((p) => add(p, c.tipo)));
  const byTipo = (tipo: string) => pool.find((p) => p.tipo === tipo)?.src ?? null;
  const previews: Record<string, string | null> = {};
  NAV_LINKS.forEach((l, i) => {
    previews[l.href] =
      (l.href === "/menu" ? byTipo("sabor") : null) ?? pool[i % Math.max(pool.length, 1)]?.src ?? null;
  });

  return (
    <>
      <SmoothScroll>
        <TransitionProvider>
          <a href="#contenido" className="sr-only z-[100] bg-brown px-5 py-3 font-display text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Saltar al contenido
          </a>
          <SiteHeader nombre={nombre} settings={settings} previews={previews} />
          {/* Hoja blanca con esquinas inferiores redondeadas (excepción de marca solo aquí) sobre un pie sticky que se revela al final. */}
          <div id="page-shell" className="relative bg-ink">
            <main id="contenido" tabIndex={-1} className="relative z-10 rounded-b-[32px] bg-bg pb-[clamp(40px,6vw,88px)] shadow-[0_24px_60px_-20px_rgba(0,0,0,.55)] outline-none [overflow:clip] md:rounded-b-[64px]">
              {children}
            </main>
            <SiteFooter settings={settings} links={NAV_LINKS} />
          </div>
        </TransitionProvider>
      </SmoothScroll>
    </>
  );
}
