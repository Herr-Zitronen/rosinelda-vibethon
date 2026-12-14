import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/site/button";
import { cutoutOf } from "@/components/site/cutout";
import { CONTAINER } from "@/components/site/layout";
import { priceLabel } from "@/components/site/price";
import { ProductVisual } from "@/components/site/product-visual";
import { COLORS, CREAM, inkFor, productColor } from "@/components/site/routes";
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
  const ink = inkFor(color);
  const cut = cutoutOf(product);
  const others = cat.products.filter((p) => p.id !== product.id);
  const name = product.nombre.replace(/^bolas?\s+de\s+/i, "");

  return (
    <>
      <article className="grain relative flex min-h-dvh items-center overflow-hidden" style={{ background: color, color: ink }} aria-labelledby="producto-titulo">
        <div className={`${CONTAINER} relative z-[2] grid items-center gap-6 pb-28 pt-28 md:grid-cols-[1.1fr_1fr] md:pb-16`}>
          <div className="rise relative z-[3] min-w-0">
            <TransitionLink href="/menu" className="inline-flex min-h-11 items-center font-display text-lg underline underline-offset-4">
              Volver al menú
            </TransitionLink>
            <p className="mt-4 font-display text-xl">{cat.nombre}</p>
            <h1 id="producto-titulo" className="mt-2 font-display text-display">
              {name}
            </h1>
            {agotado && (
              <p role="status" className="mt-4 inline-block bg-yellow px-3 py-1 font-display text-lg uppercase text-brown">
                Agotado hoy
              </p>
            )}
            {product.descripcion && <p className="mt-6 max-w-[44ch] text-body">{product.descripcion}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <p className="px-6 py-3 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-none tabular-nums" style={{ background: ink, color }}>
                {priceLabel(product.precioCents, data.ivaRateBp)}
              </p>
              {agotado ? (
                <span aria-disabled="true" className="inline-flex min-h-11 cursor-not-allowed items-center rounded-full border-2 border-current px-6 py-3 font-display text-cta opacity-80">
                  Vuelve pronto
                </span>
              ) : (
                <ButtonLink href="/arma-tu-helado" variant={ink === CREAM ? "light" : "primary"}>Arma el tuyo</ButtonLink>
              )}
            </div>
            <p className="mt-3 text-label opacity-80">Precios con IVA.</p>
          </div>
          <div className="relative mx-auto aspect-square w-[min(88vw,640px)] md:w-full">
            {cut ? (
              <div className={`float absolute inset-0 [--r:6deg]${agotado ? " grayscale" : ""}`}>
                <span aria-hidden className="absolute inset-x-[20%] bottom-[3%] h-[7%] rounded-[50%] bg-black/25 blur-[14px]" />
                <Image src={cut} alt={product.nombre} fill priority sizes="(min-width:768px) 45vw, 88vw" className="relative object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.3)]" />
              </div>
            ) : (
              <div className={`absolute inset-[6%] overflow-hidden rounded-full${agotado ? " grayscale" : ""} shadow-[0_30px_50px_-20px_rgba(0,0,0,.45)] ring-8 ring-white/40`}>
                <ProductVisual src={product.imagenUrl} alt={product.nombre} seed={product.id} sizes="(min-width:768px) 45vw, 88vw" priority />
              </div>
            )}
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section aria-labelledby="otros-titulo" className="bg-bg py-[clamp(48px,7vw,96px)]">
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
                      className="group flex h-full min-h-[44px] flex-col overflow-hidden rounded-[24px]"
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
