import type { Metadata } from "next";
import { PageBand } from "@/components/site/page-band";
import { StatCounter } from "@/components/site/stat-counter";
import { COLORS } from "@/components/site/routes";
import { StoryGallery } from "@/components/site/story-gallery";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Historia", description: "La historia de La Rosinelda, heladería, frutería y cafetería de Ibarra." };

export default async function HistoriaPage() {
  const { settings, categories, flavors, fundacion } = await getSiteData();
  const products = categories.flatMap((c) => c.products);
  return (
    <>
      <PageBand color={COLORS.brown} title="Historia" dripTo="var(--bg)">
        Cómo empezó todo y qué nos mueve cada día.
      </PageBand>
      <StoryGallery products={products} settings={settings} />
      <StatCounter
        stats={[
          ...(fundacion ? [{ value: fundacion, label: "Año de apertura" }] : []),
          { value: products.length, label: "Productos en carta" },
          { value: flavors.length, label: "Sabores de helado" },
        ]}
      />
    </>
  );
}
