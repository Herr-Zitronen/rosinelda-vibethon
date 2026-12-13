import type { Metadata } from "next";
import { Drip } from "@/components/site/drip";
import { flavorTheme } from "@/components/site/flavor-theme";
import { FlavorsPinned } from "@/components/site/flavors-pinned";
import { CONTAINER, SECTION_Y } from "@/components/site/layout";
import { PageBand } from "@/components/site/page-band";
import { priceLabel } from "@/components/site/price";
import { COLORS } from "@/components/site/routes";
import { TransitionLink } from "@/components/site/transition";
import { getSiteData } from "@/lib/site-data";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sabores", description: "Todos los sabores de helado artesanal de La Rosinelda." };

export default async function SaboresPage() {
  const { flavors, ivaRateBp } = await getSiteData();
  const first = flavors[0] ? flavorTheme(flavors[0].nombre, 0).bg : COLORS.red;
  const show = (name: string) => name.replace(/^bolas?\s+de\s+/i, "");

  return (
    <>
      <PageBand color={COLORS.red} title="Sabores" dripTo={flavors.length > 1 ? first : "var(--bg)"}>
        Helado artesanal hecho con fruta de la sierra. Cada bola, un sabor distinto.
      </PageBand>
      {flavors.length === 0 ? (
        <section className={`bg-bg ${SECTION_Y}`}>
          <div className={CONTAINER}>
            <p className="max-w-[48ch] text-lg text-fg-muted">Estamos preparando los sabores de hoy. Vuelve en un rato.</p>
          </div>
        </section>
      ) : (
        <>
          <FlavorsPinned flavors={flavors} ivaRateBp={ivaRateBp} />
          <section aria-labelledby="todos-sabores" className={`bg-bg ${SECTION_Y}`}>
            <div className={CONTAINER}>
              <h2 id="todos-sabores" className="font-display text-[clamp(2rem,4.5vw,4rem)] leading-none tracking-[-0.02em] text-brown dark:text-fg">
                Todos los sabores
              </h2>
              <p className="mt-3 text-fg-muted">Precio por bola, IVA incluido.</p>
              <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-4">
                {flavors.map((f, i) => {
                  const t = flavorTheme(f.nombre, i);
                  return (
                    <li key={f.id}>
                      <TransitionLink
                        href={`/menu/${slugify(f.nombre)}`}
                        color={t.bg}
                        label={show(f.nombre)}
                        className="group flex min-h-[110px] items-center gap-4 rounded-[24px] p-4 ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none"
                        style={{ background: t.bg, color: t.ink }}
                      >
                        <span aria-hidden className="size-14 shrink-0 rounded-full shadow-[inset_-6px_-8px_0_rgba(0,0,0,.12)] ring-2 ring-white/50" style={{ background: t.scoop }} />
                        <span className="min-w-0">
                          <span className="block font-display text-xl leading-tight">{show(f.nombre)}</span>
                          <span className="mt-1 block font-display text-lg tabular-nums">{priceLabel(f.precioCents, ivaRateBp)}</span>
                        </span>
                      </TransitionLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </>
      )}
    </>
  );
}
