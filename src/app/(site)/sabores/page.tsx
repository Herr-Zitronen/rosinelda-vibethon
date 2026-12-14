import type { Metadata } from "next";
import { Drip } from "@/components/site/drip";
import { flavorTheme } from "@/components/site/flavor-theme";
import { FlavorsPinned } from "@/components/site/flavors-pinned";
import { FlavorIndex } from "@/components/site/flavor-index";
import { CONTAINER, SECTION_Y } from "@/components/site/layout";
import { PageBand } from "@/components/site/page-band";
import { COLORS } from "@/components/site/routes";
import { getSiteData } from "@/lib/site-data";
import { ScrollCup } from "@/components/site/scroll-cup";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sabores", description: "Todos los sabores de helado artesanal de La Rosinelda." };

export default async function SaboresPage() {
  const { categories, flavors, ivaRateBp } = await getSiteData();
  const cup = categories.flatMap((c) => c.products).find((p) => p.imagenRecorteUrl)?.imagenRecorteUrl ?? null;
  const first = flavors[0] ? flavorTheme(flavors[0].nombre, 0).bg : COLORS.red;

  return (
    <>
      <ScrollCup src={cup} />
      <PageBand color={COLORS.red} title="Sabores" dripTo={flavors.length > 1 ? first : "var(--bg)"}>
        Helado artesanal hecho con fruta de la sierra. Cada bola, un sabor distinto.
      </PageBand>
      {flavors.length === 0 ? (
        <section className={`bg-bg ${SECTION_Y}`}>
          <div className={CONTAINER}>
            <p className="max-w-[48ch] text-body text-fg-muted">Estamos preparando los sabores de hoy. Vuelve en un rato.</p>
          </div>
        </section>
      ) : (
        <>
          <FlavorsPinned flavors={flavors} ivaRateBp={ivaRateBp} />
          <FlavorIndex flavors={flavors} ivaRateBp={ivaRateBp} title="Todos los sabores" id="todos-sabores" />
        </>
      )}
    </>
  );
}
