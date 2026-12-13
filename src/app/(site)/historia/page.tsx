import type { Metadata } from "next";
import { PageBand } from "@/components/site/page-band";
import { COLORS } from "@/components/site/routes";
import { StoryGallery } from "@/components/site/story-gallery";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Historia", description: "La historia de La Rosinelda, heladería de Ibarra desde 1988." };

export default async function HistoriaPage() {
  const { settings, categories } = await getSiteData();
  return (
    <>
      <PageBand color={COLORS.brown} title="Historia" dripTo="var(--bg)">
        Cómo empezó todo y qué nos mueve cada día.
      </PageBand>
      <StoryGallery products={categories.flatMap((c) => c.products)} settings={settings} />
    </>
  );
}
