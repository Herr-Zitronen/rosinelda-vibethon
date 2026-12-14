import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SplitHeading } from "./motion/split-heading";

/**
 * Cabecera de página en dos columnas (1.2fr / .8fr; apiladas en celular): bloque de tinta con grano,
 * migas, título y una línea de introducción, y a la derecha un recorte a sangre sobre el color de la página.
 * Bordes rectos, sin goteo, 2px de tinta abajo.
 */
export function PageHead({
  crumbs,
  title,
  intro,
  image,
  color,
  children,
}: {
  /** Migas intermedias; "Inicio" se antepone y el último elemento es la página actual (sin enlace). */
  crumbs: { label: string; href?: string }[];
  title: string;
  intro?: ReactNode;
  /** Recorte del producto (URL). Si falta, queda solo el color. */
  image?: string | null;
  color: string;
  children?: ReactNode;
}) {
  return (
    <section className="grid border-b-2 border-ink md:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]" aria-labelledby="page-title">
      <div className="grain grain-dark relative bg-ink text-white">
        <div className="relative z-[2] flex flex-col gap-[18px] px-[18px] pb-10 pt-28 sm:px-12 sm:pb-14 sm:pt-36">
          <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap gap-x-2 font-display text-sm uppercase tracking-wide text-white/80">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Inicio</Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  {c.href && i < crumbs.length - 1 ? (
                    <Link href={c.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{c.label}</Link>
                  ) : (
                    <span aria-current="page">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <SplitHeading id="page-title" text={title} className="font-display text-display" />
          {intro && <p className="m-0 max-w-[52ch] text-body text-white/85">{intro}</p>}
          {children}
        </div>
      </div>
      <div className="relative min-h-[300px] overflow-hidden" style={{ background: color }}>
        {image && (
          <Image
            src={image}
            alt=""
            fill
            priority
            sizes="(min-width:768px) 40vw, 100vw"
            className="object-contain object-bottom p-[4%_14%_0] drop-shadow-[0_24px_24px_rgba(0,0,0,.25)]"
          />
        )}
      </div>
    </section>
  );
}
