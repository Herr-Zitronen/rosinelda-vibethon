import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal, SectionHeading } from "./reveal";
import { Socials } from "./socials";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-yellow text-brown">{icon}</span>
      <div>
        <p className="font-display text-brown dark:text-fg">{label}</p>
        <div className="text-fg-muted">{children}</div>
      </div>
    </li>
  );
}

export function Visit({ settings }: { settings: Record<string, string> }) {
  const { direccion, horario, telefono, email, maps_query } = settings;
  return (
    <section id="visitanos" aria-label="Visítanos" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading kicker="Te esperamos" title="Visítanos" />
      <div className="grid gap-8 lg:grid-cols-2">
        <Reveal>
          <ul className="space-y-6 rounded-card border border-border bg-surface p-6 shadow-sm sm:p-8">
            {direccion && <Row icon={<MapPin aria-hidden />} label="Dirección">{direccion}</Row>}
            {horario && <Row icon={<Clock aria-hidden />} label="Horario">{horario}</Row>}
            {telefono && (
              <Row icon={<Phone aria-hidden />} label="Teléfono">
                <a href={`tel:${telefono.replace(/[^+\d]/g, "")}`} className="underline decoration-red underline-offset-4 hover:text-fg">{telefono}</a>
              </Row>
            )}
            {email && (
              <Row icon={<Mail aria-hidden />} label="Correo">
                <a href={`mailto:${email}`} className="underline decoration-red underline-offset-4 hover:text-fg">{email}</a>
              </Row>
            )}
            <li><Socials settings={settings} /></li>
          </ul>
        </Reveal>
        {maps_query && (
          <Reveal delay={0.1}>
            <div className="h-80 overflow-hidden rounded-[2rem] border-4 border-brown shadow-xl dark:border-beige lg:h-full lg:min-h-[26rem]">
              <iframe
                title={`Mapa de ubicación de ${settings.nombre_local ?? "nuestro local"}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(maps_query)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="size-full border-0"
                allowFullScreen
              />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
