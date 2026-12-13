import type { Metadata } from "next";
import { Builder } from "@/components/site/builder";
import { CONTAINER, SECTION_Y } from "@/components/site/layout";
import { PageBand } from "@/components/site/page-band";
import { COLORS } from "@/components/site/routes";
import { ButtonLink } from "@/components/site/button";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Arma tu helado", description: "Elige base, sabores y toppings y pide tu helado por WhatsApp." };

export default async function BuilderPage() {
  const { settings, categories, ivaRateBp } = await getSiteData();
  const byTipo = (t: string) => categories.filter((c) => c.tipo === t).flatMap((c) => c.products);
  const bases = byTipo("cono");
  const flavors = byTipo("sabor");
  const toppings = byTipo("topping");
  const nombre = settings.nombre_local ?? "La Rosinelda";

  return (
    <>
      <PageBand color={COLORS.sky} title="Arma tu helado" dripTo="var(--bg)">
        Tú decides: la base, los sabores y los toppings.
      </PageBand>
      {flavors.length > 0 ? (
        <Builder bases={bases} flavors={flavors} toppings={toppings} ivaRateBp={ivaRateBp} whatsapp={settings.whatsapp} nombre={nombre} />
      ) : (
        <section className={`bg-bg ${SECTION_Y}`}>
          <div className={`${CONTAINER} flex flex-col items-start gap-6`}>
            <p className="max-w-[48ch] text-lg text-fg-muted">Todavía no hay sabores disponibles para armar tu helado. Mientras tanto, mira lo que tenemos en la carta.</p>
            <ButtonLink href="/menu">Ver el menú</ButtonLink>
          </div>
        </section>
      )}
    </>
  );
}
