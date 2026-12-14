import Link from "next/link";
import { IconArrowRight, IconArrowUpRight } from "./icons";
import { type NavLink } from "./routes";
import { TransitionLink } from "./transition";
import { FooterWordmark } from "./footer-wordmark";
import { FooterCol, FooterStatus } from "./footer-parts";

const PLATE =
  "group/plate inline-flex min-h-12 items-center gap-3 border-2 border-yellow bg-yellow px-5 font-display text-cta text-ink shadow-[4px_4px_0_#FFFFFF] transition-[transform,box-shadow,background-color] duration-200 ease-out-soft hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#FFFFFF] focus-visible:-translate-x-0.5 focus-visible:-translate-y-0.5 focus-visible:shadow-[6px_6px_0_#FFFFFF] active:translate-x-1 active:translate-y-1 active:shadow-none motion-reduce:transition-none";
const PLATE_SEC = PLATE.replace("bg-yellow", "bg-transparent").replace("text-ink", "text-white").replace("border-yellow", "border-white");

const LINK =
  "inline-flex min-h-11 items-center bg-[linear-gradient(#FBD356,#FBD356)] bg-[length:0_3px] bg-[position:0_75%] bg-no-repeat text-white transition-[background-size] duration-300 ease-out-soft hover:bg-[length:100%_3px] focus-visible:bg-[length:100%_3px] motion-reduce:transition-none";

/**
 * Pie con revelado de cortina: queda `sticky` al fondo del viewport detrás de la hoja (`main`, z-10, esquinas
 * inferiores redondeadas) y se descubre al terminar la página. Debe ser hermano de `main` dentro de `#page-shell`.
 */
export function SiteFooter({ settings, links: navLinks }: { settings: Record<string, string>; links: NavLink[] }) {
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : null;
  const mapsHref = settings.maps_query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.maps_query)}` : null;
  const internal: NavLink[] = [...navLinks.filter((l) => l.href !== "/"), { href: "/pedido", label: "Pedido" }];
  const socials = [
    { href: settings.instagram, label: "Instagram" },
    { href: settings.facebook, label: "Facebook" },
    { href: settings.tiktok, label: "TikTok" },
  ].filter((s) => s.href);

  return (
    <footer className="grain grain-dark relative -mt-[32px] pt-[32px] md:-mt-[64px] md:pt-[64px] md:sticky md:bottom-0 z-0 overflow-hidden bg-[#211711] text-white">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-[clamp(16px,4vw,56px)] pb-8 pt-[clamp(72px,9vw,128px)]">
        <FooterCol index={0} className="flex flex-col items-start gap-5">
          <p className="max-w-[14ch] font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[.95]">Ven por una copa.</p>
          <FooterStatus horario={settings.horario} />
          {settings.direccion && <p className="max-w-[40ch] text-body text-white/85">{settings.direccion}</p>}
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

        <FooterWordmark text={nombre.replace(/^la\s+/i, "")} />

        <nav aria-label="Pie de página" className="relative z-[1] border-t border-white/20 pt-4 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] text-label md:pb-[env(safe-area-inset-bottom)]">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <li className="mr-auto min-h-11 content-center text-white/80">© {new Date().getFullYear()} {nombre}</li>
            {internal.map((l) => (
              <li key={l.href}>
                <TransitionLink href={l.href} className={LINK}>{l.label}</TransitionLink>
              </li>
            ))}
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                  {s.label}
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </li>
            ))}
            <li>
              <Link href="/login" className={LINK}>Acceso personal</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
