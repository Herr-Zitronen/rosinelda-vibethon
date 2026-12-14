import type { Metadata } from "next";
import { FlavorIndex } from "@/components/site/flavor-index";
import { Menu } from "@/components/site/menu";
import { PageHead } from "@/components/site/page-head";
import { pageMeta } from "@/components/site/routes";
import { ScrollCup } from "@/components/site/scroll-cup";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Menú", description: "Carta completa de La Rosinelda: copas, frutas, bebidas y sabores." };

export default async function MenuPage() {
  const { categories, flavors, ivaRateBp } = await getSiteData();
  const all = categories.flatMap((c) => c.products);
  const cup = all.find((p) => p.imagenRecorteUrl)?.imagenRecorteUrl ?? null;
  const menuCats = categories.filter((c) => c.tipo !== "cono" && c.tipo !== "topping");
  return (
    <>
      <ScrollCup src={cup} />
      <PageHead
        crumbs={[{ label: "Menú" }]}
        title="Menú"
        intro="Copas, frutas, bebidas y helado por bola. Todo con IVA incluido."
        image={cup}
        color={pageMeta("/menu").color}
      />
      <Menu categories={menuCats} ivaRateBp={ivaRateBp} />
      {flavors.length > 0 && <FlavorIndex flavors={flavors} ivaRateBp={ivaRateBp} title="Sabores" id="sabores" />}
    </>
  );
}
