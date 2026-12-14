import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/site/button";
import { cutoutOf } from "@/components/site/cutout";
import { CONTAINER } from "@/components/site/layout";
import { priceLabel } from "@/components/site/price";
import { PageHead } from "@/components/site/page-head";
import { ProductVisual } from "@/components/site/product-visual";
import { COLORS, inkFor, productColor } from "@/components/site/routes";
import { TransitionLink } from "@/components/site/transition";
import { getSiteData } from "@/lib/site-data";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

async function find(slug: string) {
  const data = await getSiteData();
  for (const cat of data.categories) {
    const product = cat.products.find((p) => slugify(p.nombre) === slug);
    if (product) return { data, cat, product };
  }
  return null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const found = await find((await params).slug);
  if (!found) return { title: "Producto no encontrado" };
  return { title: found.product.nombre, description: found.product.descripcion || `${found.product.nombre} en La Rosinelda.` };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const found = await find((await params).slug);
  if (!found) notFound();
  const { data, cat, product } = found;
  const agotado = !!product.agotado;
  const color = agotado ? COLORS.sky : productColor(product, cat);
  const cut = cutoutOf(product);
  const others = cat.products.filter((p) => p.id !== product.id);
  const name = product.nombre.replace(/^bolas?\s+de\s+/i, "");

  return (
    <>
      <PageHead
        crumbs={[{ label: "Menú", href: "/menu" }, { label: name }]}
        title={name}
        intro={product.descripcion || cat.nombre}
        image={cut ?? product.imagenUrl}
        color={color}
      />
      <section aria-label="Precio y pedido" className="bg-bg py-[clamp(32px,5vw,64px)]">
        <div className={`${CONTAINER} flex flex-wrap items-center gap-4`}>
          {agotado && (
            <p role="status" className="inline-block bg-yellow px-3 py-1 font-display text-lg uppercase text-brown">
              Agotado hoy
            </p>
          )}
          <p className="price-plate text-[clamp(1.75rem,3.4vw,2.75rem)]">{priceLabel(product.precioCents, data.ivaRateBp)}</p>
          {agotado ? (
            <span aria-disabled="true" className="inline-flex min-h-12 cursor-not-allowed items-center border-2 border-brown px-6 py-3 font-display text-cta text-brown opacity-80">
              Vuelve pronto
            </span>
          ) : (
            <ButtonLink href="/pedido" variant="primary">Arma el tuyo</ButtonLink>
          )}
          <TransitionLink href="/menu" className="inline-flex min-h-11 items-center font-display text-lg text-brown underline underline-offset-4">
            Volver al menú
          </TransitionLink>
        </div>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="otros-titulo" className="bg-surface-2 py-[clamp(48px,7vw,96px)]">
          <div className={CONTAINER}>
            <h2 id="otros-titulo" className="font-display text-h2 text-brown dark:text-fg">
              Otros de la categoría
            </h2>
            <ul className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
              {others.map((p) => {
                const c = productColor(p, cat);
                const k = cutoutOf(p);
                return (
                  <li key={p.id} className="w-[200px] shrink-0 snap-start sm:w-[230px]">
                    <TransitionLink
                      href={`/menu/${slugify(p.nombre)}`}
                      color={c}
                      label={p.nombre}
                      className="group flex h-full min-h-[44px] flex-col overflow-hidden "
                      style={{ background: c, color: inkFor(c) }}
                    >
                      <span className="relative block aspect-square">
                        {k ? (
                          <Image src={k} alt="" fill sizes="230px" className="object-contain p-4 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:scale-105 motion-reduce:transition-none" />
                        ) : (
                          <ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes="230px" />
                        )}
                      </span>
                      <span className="block p-4 pt-0">
                        <span className="block font-display text-cta leading-tight">{p.nombre}</span>
                        <span className="mt-1 block font-display tabular-nums">{priceLabel(p.precioCents, data.ivaRateBp)}</span>
                      </span>
                    </TransitionLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
