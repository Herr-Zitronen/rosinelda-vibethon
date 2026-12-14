import Link from "next/link";
import { IconArrowRight, IconArrowUpRight } from "./icons";
import { Socials } from "./socials";
import { type NavLink } from "./routes";
import { TransitionLink } from "./transition";
import { FooterWordmark } from "./footer-wordmark";
import { BackToTop, FooterCol, FooterCutout, FooterStatus } from "./footer-parts";

const PLATE =
  "group/plate inline-flex min-h-12 items-center gap-3 border-2 border-yellow bg-yellow px-5 font-display text-cta text-ink shadow-[4px_4px_0_#FFFFFF] transition-[transform,box-shadow,background-color] duration-200 ease-out-soft hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#FFFFFF] focus-visible:-translate-x-0.5 focus-visible:-translate-y-0.5 focus-visible:shadow-[6px_6px_0_#FFFFFF] active:translate-x-1 active:translate-y-1 active:shadow-none motion-reduce:transition-none";
const PLATE_SEC = PLATE.replace("bg-yellow", "bg-transparent").replace("text-ink", "text-white").replace("border-yellow", "border-white");

const SCALLOP = "radial-gradient(circle at 50% 100%, #000 9.5px, transparent 10px)";

/** Pie: papel de ticket rasgado en tinta, enunciado grande, enlaces, horario, redes y nombre gigante. */
export function SiteFooter({ settings, links: navLinks, cutout }: { settings: Record<string, string>; links: NavLink[]; cutout?: string | null }) {
  const links: NavLink[] = [...navLinks, { href: "/pedido", label: "Pedido" }];
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : null;
  const mapsHref = settings.maps_query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.maps_query)}` : null;
  const horarioRows = (settings.horario ?? "").split(/\r?\n/).map((r) => r.trim()).filter(Boolean);

  return (
    <footer className="relative mt-[clamp(32px,5vw,64px)] pb-[env(safe-area-inset-bottom)]">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[10px] -translate-y-full bg-ink"
        style={{ WebkitMaskImage: SCALLOP, maskImage: SCALLOP, WebkitMaskSize: "20px 10px", maskSize: "20px 10px", WebkitMaskRepeat: "repeat-x", maskRepeat: "repeat-x" }}
      />
      {cutout && <FooterCutout src={cutout} />}
      <div className="grain grain-dark relative overflow-hidden bg-ink text-white">
        <div className="grid-12 mx-auto max-w-[1400px] gap-y-12 px-[clamp(16px,4vw,56px)] pb-12 pt-[clamp(56px,7vw,104px)]">
          <FooterCol index={0} className="col-span-4 flex flex-col items-start gap-6 md:col-span-12 lg:col-span-5">
            <p className="max-w-[12ch] font-display text-[clamp(2.75rem,7vw,6rem)] leading-[.95]">Ven por una copa.</p>
            <FooterStatus horario={settings.horario} />
            {settings.direccion && <p className="max-w-[34ch] text-body text-white/85">{settings.direccion}</p>}
            <div className="flex flex-wrap gap-4 pb-1 pr-1">
              {mapsHref ? (
                <a href={mapsHref} target="_blank" rel="noopener noreferrer" className={PLATE}>
                  Cómo llegar
                  <IconArrowUpRight className="size-5" />
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              ) : (
                <TransitionLink href="/visitanos" className={PLATE}>
                  Cómo llegar
                  <IconArrowRight className="size-5" />
                </TransitionLink>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className={PLATE_SEC}>
                  Pedir por WhatsApp
                  <IconArrowUpRight className="size-5" />
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              )}
            </div>
          </FooterCol>

          <FooterCol index={1} className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-6">
            <nav aria-label="Pie de página">
              <ul className="flex flex-col">
                {links.map((l) => (
                  <li key={l.href}>
                    <TransitionLink href={l.href} className="group/link flex min-h-12 items-center gap-3 py-1 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] leading-tight text-white focus-visible:text-yellow">
                      <IconArrowRight className="size-[.7em] -translate-x-3 opacity-0 transition-[transform,opacity] duration-300 ease-out-soft group-hover/link:translate-x-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:opacity-100 motion-reduce:transition-none" />
                      <span className="-ml-[calc(.7em+.75rem)] bg-[linear-gradient(#FBD356,#FBD356)] bg-[length:0_4px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size,margin] duration-300 ease-out-soft group-hover/link:ml-0 group-hover/link:bg-[length:100%_4px] group-focus-visible/link:ml-0 group-focus-visible/link:bg-[length:100%_4px] motion-reduce:transition-none">
                        {l.label}
                      </span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>
          </FooterCol>

          <FooterCol index={2} className="col-span-4 flex flex-col gap-8 md:col-span-6 lg:col-span-3">
            {horarioRows.length > 0 && (
              <div>
                <h2 className="mb-3 border-b-2 border-white/25 pb-2 font-display text-label uppercase tracking-widest text-yellow">Horario</h2>
                <ul className="flex flex-col">
                  {horarioRows.map((r, i) => (
                    <li key={i} className="border-b border-white/15 py-2 text-body text-white/90">{r}</li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h2 className="mb-3 font-display text-label uppercase tracking-widest text-yellow">Síguenos</h2>
              <Socials settings={settings} tone="outline" />
            </div>
          </FooterCol>
        </div>

        <div className="border-t-4 border-yellow">
          <FooterWordmark text={nombre.replace(/^la\s+/i, "")} />
        </div>

        <div className="relative z-[1] mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-[clamp(16px,4vw,56px)] py-4 pb-[calc(1rem+5.5rem)] text-label text-white/80 md:pb-4">
          <p>© {new Date().getFullYear()} {nombre} · Ibarra, Ecuador</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/login" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-yellow focus-visible:text-yellow">Acceso personal</Link>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
