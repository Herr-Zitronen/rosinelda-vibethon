import Image from "next/image";
import { z } from "zod";
import type { PublicProduct } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { cutoutOf } from "./cutout";
import { ProductVisual } from "./product-visual";
import { StoryMotion } from "./story-motion";

type Hito = { titulo: string; texto: string };

const hitosSchema = z
  .array(z.object({ titulo: z.string().min(1).max(80), texto: z.string().max(280).default("") }))
  .min(1)
  .max(8);

/** Texto neutro, sin años. Se reemplaza por settings.historia_hitos si existe. */
const DEFAULT_HITOS: Hito[] = [
  { titulo: "Abre la vitrina en Ibarra", texto: "Una heladería de barrio con helados hechos con cariño, para compartir." },
  { titulo: "La copa de la casa", texto: "Bolas generosas, fruta y toppings armados al momento frente a ti." },
  { titulo: "El placer de saborear", texto: "La misma receta de siempre, ahora también a un clic de distancia." },
];

function parseHitos(raw: string | undefined): Hito[] {
  if (!raw) return DEFAULT_HITOS;
  try {
    const r = hitosSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : DEFAULT_HITOS;
  } catch {
    return DEFAULT_HITOS;
  }
}

const BG = ["bg-beige", "bg-white", "bg-sky"];

/** Historia del local (desde ajustes) y tres figuras rectas con sombra dura. */
export function StoryGallery({ products, settings }: { products: PublicProduct[]; settings: Record<string, string> }) {
  const hitos = parseHitos(settings.historia_hitos);
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const withCut = products.filter((p) => cutoutOf(p));
  const pics = (withCut.length >= 3 ? withCut : products.filter((p) => cutoutOf(p) || p.imagenUrl)).slice(0, 3);
  return (
    <section id="historia" aria-labelledby="historia-titulo" className={`scroll-mt-20 bg-bg ${SECTION_Y} pt-0 sm:pt-0`}>
      <StoryMotion className={CONTAINER}>
        <SectionTitle title="Nuestra historia" label="Nuestra historia" meta="Ibarra" />
        <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] md:gap-12">
          <h3 id="historia-titulo" className="font-display text-h3 text-brown">Una heladería de barrio que creció junto a Ibarra. Así se ha ido armando {nombre}.</h3>
          <div data-story-history className="grid gap-4 text-body">
            {hitos.map((h) => (
              <p key={h.titulo} className="m-0">
                <b className="font-bold">{h.titulo}.</b> {h.texto}
              </p>
            ))}
          </div>
        </div>
        {pics.length > 0 && (
          <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3">
            {pics.map((p, i) => {
              const cut = cutoutOf(p);
              return (
                <li key={p.id} data-story-fig className={i === 2 ? "col-span-2 sm:col-span-1" : ""}>
                  <figure className="m-0 border-2 border-ink shadow-[4px_4px_0_var(--ink)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[9px_9px_0_var(--ink)] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0">
                    <div className={`relative aspect-square ${BG[i % BG.length]}`}>
                      {cut ? (
                        <Image src={cut} alt="" fill sizes="(min-width:640px) 30vw, 50vw" className="object-contain p-[10%]" />
                      ) : (
                        <ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes="(min-width:640px) 30vw, 50vw" />
                      )}
                    </div>
                    <figcaption className="border-t-2 border-ink px-3 py-2.5 text-sm">{p.nombre}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        )}
      </StoryMotion>
    </section>
  );
}
