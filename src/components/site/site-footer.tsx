import Link from "next/link";
import { Logo } from "./logo";
import { Socials } from "./socials";
import type { NavLink } from "./site-header";

export function SiteFooter({ settings, links }: { settings: Record<string, string>; links: NavLink[] }) {
  const nombre = settings.nombre_local ?? "La Rosinelda";
  return (
    <footer className="bg-brown text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <span className="inline-block rounded-2xl bg-[#fbf6ec] p-1.5"><Logo size={64} alt={nombre} className="dark:bg-transparent" /></span>
          {settings.slogan && <p className="mt-3 font-display text-xl text-yellow">{settings.slogan}</p>}
        </div>
        <nav aria-label="Pie de página">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} className="inline-flex min-h-11 items-center text-white/90 hover:text-yellow">{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="space-y-4">
          {settings.direccion && <p className="text-white/90">{settings.direccion}</p>}
          <Socials settings={settings} tone="dark" />
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-white/80 sm:px-6">
          <p>© {new Date().getFullYear()} {nombre} · Ibarra, Ecuador · Desde 1988</p>
          <Link href="/login" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-yellow">Acceso personal</Link>
        </div>
      </div>
    </footer>
  );
}
