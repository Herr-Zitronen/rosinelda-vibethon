import type { Metadata } from "next";
import { Menu } from "@/components/site/menu";
import { PageBand } from "@/components/site/page-band";
import { COLORS } from "@/components/site/routes";
import { getSiteData } from "@/lib/site-data";
import { ScrollCup } from "@/components/site/scroll-cup";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Menú", description: "Carta completa de La Rosinelda: copas, frutas, bebidas y más." };

export default async function MenuPage() {
  const { categories, ivaRateBp } = await getSiteData();
  const cup = categories.flatMap((c) => c.products).find((p) => p.imagenRecorteUrl)?.imagenRecorteUrl ?? null;
  const menuCats = categories.filter((c) => c.tipo !== "cono" && c.tipo !== "topping");
  return (
    <>
      <ScrollCup src={cup} />
      <PageBand color={COLORS.yellow} title="Menú" dripTo="var(--surface-2)">
        Elige una categoría y antójate. Toca un producto para verlo de cerca.
      </PageBand>
      <Menu categories={menuCats} ivaRateBp={ivaRateBp} />
    </>
  );
}
