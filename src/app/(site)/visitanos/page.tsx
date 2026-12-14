import type { Metadata } from "next";
import { PageHead } from "@/components/site/page-head";
import { Promos } from "@/components/site/promos";
import { pageMeta } from "@/components/site/routes";
import { StoryGallery } from "@/components/site/story-gallery";
import { Visit } from "@/components/site/visit";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visítanos", description: "Dirección, horario, contacto e historia de La Rosinelda en Ibarra." };

export default async function VisitanosPage() {
  const { settings, promotions, categories } = await getSiteData();
  const products = categories.flatMap((c) => c.products);
  const cuts = products.filter((p) => p.imagenRecorteUrl);
  const head = cuts[Math.min(1, cuts.length - 1)]?.imagenRecorteUrl ?? null;
  return (
    <>
      <PageHead
        crumbs={[{ label: "Visítanos" }]}
        title="Visítanos"
        intro="Pasa a vernos, te esperamos con un helado."
        image={head}
        color={pageMeta("/visitanos").color}
      />
      <Visit settings={settings} />
      <StoryGallery products={products} settings={settings} />
      <Promos items={promotions} />
    </>
  );
}
