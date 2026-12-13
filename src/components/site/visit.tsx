import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { Socials } from "./socials";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-yellow text-brown [&_svg]:size-5">{icon}</span>
      <div className="min-w-0">
        <p className="font-display text-lg text-brown dark:text-fg">{label}</p>
        <div className="text-[17px] leading-[1.6] text-fg-muted">{children}</div>
      </div>
    </li>
  );
}

export function Visit({ settings }: { settings: Record<string, string> }) {
  const { direccion, horario, telefono, email, maps_query } = settings;
  const sw = 1.75;
  return (
    <section id="visitanos" aria-label="Visítanos" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <SectionTitle kicker="Te esperamos" title="Visítanos" />
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <ul className="space-y-6 rounded-[28px] bg-surface p-6 shadow-[0_24px_48px_-28px_rgba(61,32,8,.35)] ring-1 ring-border sm:p-8">
            {direccion && <Row icon={<MapPin strokeWidth={sw} aria-hidden />} label="Dirección">{direccion}</Row>}
            {horario && <Row icon={<Clock strokeWidth={sw} aria-hidden />} label="Horario">{horario}</Row>}
            {telefono && (
              <Row icon={<Phone strokeWidth={sw} aria-hidden />} label="Teléfono">
                <a href={`tel:${telefono.replace(/[^+\d]/g, "")}`} className="inline-flex min-h-11 items-center underline decoration-red underline-offset-4 hover:text-fg">{telefono}</a>
              </Row>
            )}
            {email && (
              <Row icon={<Mail strokeWidth={sw} aria-hidden />} label="Correo">
                <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center break-all underline decoration-red underline-offset-4 hover:text-fg">{email}</a>
              </Row>
            )}
            <li><Socials settings={settings} /></li>
          </ul>
          {maps_query && (
            <div className="h-80 overflow-hidden rounded-[28px] bg-surface-2 shadow-[0_24px_48px_-28px_rgba(61,32,8,.45)] ring-1 ring-border lg:h-full lg:min-h-[26rem]">
              <iframe
                title={`Mapa de ubicación de ${settings.nombre_local ?? "nuestro local"}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(maps_query)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="size-full border-0"
                allowFullScreen
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
