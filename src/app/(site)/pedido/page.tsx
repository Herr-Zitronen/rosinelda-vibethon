import type { Metadata } from "next";
import Image from "next/image";
import { CONTAINER, SECTION_Y } from "@/components/site/layout";
import { OrderView } from "@/components/site/order/order-view";
import { getSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tu pedido", description: "Elige de la carta o arma tu helado, revisa el ticket y envíalo por WhatsApp." };

export default async function PedidoPage() {
  const { settings, categories, ivaRateBp } = await getSiteData();
  const byTipo = (t: string) => categories.filter((c) => c.tipo === t).flatMap((c) => c.products);
  const carta = categories.filter((c) => !["sabor", "cono", "topping"].includes(c.tipo)).flatMap((c) => c.products);
  const cut = carta.find((p) => p.imagenRecorteUrl)?.imagenRecorteUrl ?? null;
  const nombre = settings.nombre_local ?? "La Rosinelda";

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className={`${CONTAINER} relative flex items-end justify-between gap-6 pb-[clamp(32px,5vw,64px)] pt-[clamp(6.5rem,13vw,10rem)]`}>
          <div>
            <h1 className="font-display text-display">Tu pedido</h1>
            <p className="mt-4 max-w-[48ch] text-body text-white/85">Elige, revisa el ticket y envíalo por WhatsApp. Lo preparamos al momento.</p>
          </div>
          {cut && <Image src={cut} alt="" width={260} height={260} priority className="hidden h-auto w-[clamp(140px,20vw,260px)] object-contain sm:block" />}
        </div>
      </section>
      <section className={`bg-bg ${SECTION_Y}`}>
        <div className={CONTAINER}>
          <OrderView
            carta={carta}
            bases={byTipo("cono")}
            flavors={byTipo("sabor")}
            toppings={byTipo("topping")}
            ivaRateBp={ivaRateBp}
            whatsapp={settings.whatsapp}
            nombre={nombre}
          />
        </div>
      </section>
    </>
  );
}
