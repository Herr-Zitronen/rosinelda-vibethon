import Image from "next/image";
import { Reveal } from "./reveal";

export type Photo = { src: string; alt: string };

export function History({ nombre, direccion, photos }: { nombre: string; direccion?: string; photos: Photo[] }) {
  const years = new Date().getFullYear() - 1988;
  const tilt = ["-rotate-3", "rotate-2", "rotate-3", "-rotate-2"];
  return (
    <section id="historia" aria-label="Nuestra historia" className="relative scroll-mt-24 overflow-hidden bg-beige py-16 text-brown sm:py-24 dark:bg-surface-2 dark:text-fg">
      <div aria-hidden className="absolute -top-24 right-[-5rem] size-72 rounded-full bg-yellow/70 dark:bg-yellow/10" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <p className="font-display text-[7rem] leading-none text-red sm:text-[9rem] dark:text-yellow">1988</p>
          <h2 className="-mt-2 font-display text-3xl sm:text-5xl">Desde 1988, endulzando Ibarra</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed">
            Hace más de {years} años {nombre} abrió sus puertas con una idea sencilla: helados, frutas y café hechos con cariño, para compartir en familia.
            Hoy seguimos siendo el punto de encuentro de abuelos, padres y nietos{direccion ? `, en ${direccion}` : ""}.
          </p>
          <p className="mt-4 inline-block rounded-full bg-brown px-5 py-2 font-display text-white dark:bg-yellow dark:text-brown">Tres generaciones, un mismo sabor</p>
        </Reveal>
        <div className="grid grid-cols-2 gap-4" aria-label="Galería">
          {photos.slice(0, 4).map((p, i) => (
            <Reveal key={p.src} delay={i * 0.1} className={i % 2 ? "mt-8" : ""}>
              <div className={`relative aspect-[4/5] overflow-hidden rounded-3xl border-[6px] border-white shadow-xl transition hover:rotate-0 dark:border-surface ${tilt[i]}`}>
                <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 280px, 45vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
