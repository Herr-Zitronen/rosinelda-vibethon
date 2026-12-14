import { ButtonLink } from "./button";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { Socials } from "./socials";

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-4 border-t border-beige py-2 text-body">
      <span>{label}</span>
      <b className="text-right font-bold">{children}</b>
    </div>
  );
}

/** Caja de mapa + datos del local (todo viene de settings). */
export function Visit({ settings }: { settings: Record<string, string> }) {
  const { direccion, horario, telefono, email, maps_query } = settings;
  const mapsHref = maps_query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(maps_query)}` : null;
  return (
    <section id="visitanos" aria-label="Cómo llegar" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <div className="grid border-2 border-ink md:grid-cols-2">
          <div className="relative min-h-[360px] bg-sky">
            {maps_query ? (
              <iframe
                title={`Mapa de ubicación de ${settings.nombre_local ?? "nuestro local"}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(maps_query)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 size-full border-0"
                allowFullScreen
              />
            ) : null}
          </div>
          <div className="grid content-start gap-5 p-6 sm:p-9">
            <SectionTitle title="Cómo llegar" />
            {direccion && <p className="m-0 font-display text-h3 text-brown">{direccion}</p>}
            <div>
              {horario && <Line label="Horario">{horario}</Line>}
              {telefono && (
                <Line label="Teléfono">
                  <a href={`tel:${telefono.replace(/[^+\d]/g, "")}`} className="inline-flex min-h-11 items-center underline decoration-red underline-offset-4">{telefono}</a>
                </Line>
              )}
              {email && (
                <Line label="Correo">
                  <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center break-all underline decoration-red underline-offset-4">{email}</a>
                </Line>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {mapsHref && <ButtonLink href={mapsHref} external>Abrir en Maps</ButtonLink>}
              <ButtonLink href="/pedido" variant="light">Pedir</ButtonLink>
            </div>
            <Socials settings={settings} />
          </div>
        </div>
      </div>
    </section>
  );
}
