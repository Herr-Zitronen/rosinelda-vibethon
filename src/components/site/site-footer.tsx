import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Socials } from "./socials";
import { parseFundacion } from "@/lib/site-data";
import { type NavLink } from "./routes";
import { TransitionLink } from "./transition";

const CTA_BASE =
  "group/cta relative grid size-32 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-cream p-4 text-center font-display text-cta leading-tight text-cream transition-transform duration-200 active:scale-[.97] sm:size-36";

/** Pie: panel marrón inset con la pila de enlaces gigante y un círculo de acción que se llena desde abajo. */
export function SiteFooter({ settings, links }: { settings: Record<string, string>; links: NavLink[] }) {
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : null;
  const ctaInner = (label: string) => (
    <>
      <span aria-hidden className="absolute inset-0 translate-y-full rounded-full bg-cream transition-transform duration-500 ease-out-soft group-hover/cta:translate-y-0 group-focus-visible/cta:translate-y-0 motion-reduce:transition-none" />
      <span className="relative flex flex-col items-center gap-1 transition-colors duration-500 group-hover/cta:text-brown group-focus-visible/cta:text-brown">
        {label}
        <ArrowUpRight className="size-6" strokeWidth={2} aria-hidden />
      </span>
    </>
  );

  return (
    <footer className="bg-bg px-2 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[clamp(32px,5vw,64px)] sm:px-6 md:pb-6">
      <div className="mx-auto max-w-[1400px] overflow-hidden rounded-[32px] bg-brown text-cream">
        <div className="grid gap-12 px-6 pb-12 pt-[clamp(40px,6vw,80px)] sm:px-[clamp(24px,5vw,72px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div className="flex flex-col items-start gap-8 lg:order-2 lg:items-start">
            <nav aria-label="Pie de página" className="w-full">
              <ul>
                {links.map((l) => (
                  <li key={l.href} className="border-b border-cream/15 last:border-b-0">
                    <TransitionLink href={l.href} className="group/link flex min-h-14 items-center overflow-hidden py-1 font-display text-[clamp(2.25rem,6.5vw,5.5rem)] leading-[1.05] text-cream hover:text-yellow focus-visible:text-yellow">
                      <span className="inline-block transition-transform duration-300 ease-out-soft group-hover/link:translate-x-3 group-focus-visible/link:translate-x-3 motion-reduce:transition-none">{l.label}</span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex flex-col items-start gap-8 lg:order-1">
            <span className="grid size-28 place-items-center rounded-full bg-white p-3">
              <Image src="/brand/rosinelda-logo.svg" alt={nombre} width={80} height={83} style={{ height: "auto" }} />
            </span>
            {settings.slogan && <p className="max-w-[26ch] font-display text-h3 text-yellow">{settings.slogan}</p>}
            {settings.direccion && <p className="max-w-[32ch] text-body text-cream/90">{settings.direccion}</p>}
            <Socials settings={settings} tone="dark" />
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={CTA_BASE}>
                {ctaInner("Pedir por WhatsApp")}
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </a>
            ) : (
              <TransitionLink href="/visitanos" className={CTA_BASE}>
                {ctaInner("Visítanos")}
              </TransitionLink>
            )}
          </div>
        </div>
        <div className="border-t border-cream/15">
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-label text-cream/80 sm:px-[clamp(24px,5vw,72px)]">
            <p>© {new Date().getFullYear()} {nombre} · Ibarra, Ecuador{parseFundacion(settings.fundacion) ? ` · Desde ${parseFundacion(settings.fundacion)}` : ""}</p>
            <Link href="/login" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-yellow">Acceso personal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
