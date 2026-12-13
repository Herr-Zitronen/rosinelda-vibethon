import type { Metadata } from "next";
import { PageBand } from "@/components/site/page-band";
import { Promos } from "@/components/site/promos";
import { COLORS } from "@/components/site/routes";
import { Visit } from "@/components/site/visit";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visítanos", description: "Dirección, horario y contacto de La Rosinelda en Ibarra." };

export default async function VisitanosPage() {
  const { settings, promotions } = await getSiteData();
  return (
    <>
      <PageBand color={COLORS.beige} title="Visítanos">Pasa a vernos, te esperamos con un helado.</PageBand>
      <Visit settings={settings} />
      <Promos items={promotions} />
    </>
  );
}
