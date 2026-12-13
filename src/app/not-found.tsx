import Image from "next/image";
import type { Metadata } from "next";
import art from "@/db/seed-images.json";
import { ButtonLink } from "@/components/site/button";

export const metadata: Metadata = { title: "Página no encontrada" };

/** E1: sin acceso a la base de datos; usa imágenes del seed. */
export default function NotFound() {
  return (
    <main id="contenido" className="grain relative grid min-h-dvh place-items-center overflow-hidden bg-sky px-4 py-16 text-center text-brown">
      <div className="relative z-[2] flex flex-col items-center">
        <div className="relative">
          <p aria-hidden className="font-display text-[clamp(7rem,32vw,24rem)] leading-[0.8] tracking-[-0.05em]">404</p>
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[8%] aspect-square w-[min(46vw,340px)] -translate-x-1/2 rotate-180 drop-shadow-[0_24px_24px_rgba(0,0,0,.25)]">
            <Image src={art["cutout-copa-payaso"]} alt="" fill priority sizes="340px" className="object-contain" />
          </div>
        </div>
        <h1 className="mt-6 font-display text-[clamp(1.75rem,4vw,3rem)] leading-tight">
          <span className="sr-only">Error 404. </span>Se nos derritió esta página.
        </h1>
        <p className="mt-3 max-w-[40ch] text-lg">No encontramos lo que buscabas, pero el helado sigue en su punto.</p>
        <ButtonLink href="/" className="mt-8" color="#7DCBE3" label="Inicio">Volver al inicio</ButtonLink>
      </div>
    </main>
  );
}
