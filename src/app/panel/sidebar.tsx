"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ShoppingCart, LayoutDashboard, IceCreamCone, Boxes, Receipt, Megaphone, Settings, LogOut, Menu, X, ChefHat, PanelLeftClose, PanelLeftOpen, Globe,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/cn";
import type { Role } from "@/server/permissions";

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; roles: Role[] };
const ITEMS: Item[] = [
  { href: "/panel/pos", label: "Punto de venta", icon: ShoppingCart, roles: ["admin", "cajero"] },
  { href: "/panel/pedidos", label: "Pedidos", icon: ChefHat, roles: ["admin", "cajero"] },
  { href: "/panel/facturas", label: "Facturas", icon: Receipt, roles: ["admin", "cajero"] },
  { href: "/panel/dashboard", label: "Panel de gestión", icon: LayoutDashboard, roles: ["admin", "cajero"] },
  { href: "/panel/catalogo", label: "Catálogo", icon: IceCreamCone, roles: ["admin", "cajero"] },
  { href: "/panel/inventario", label: "Inventario", icon: Boxes, roles: ["admin", "cajero"] },
  { href: "/panel/promociones", label: "Promociones", icon: Megaphone, roles: ["admin"] },
  { href: "/panel/ajustes", label: "Ajustes", icon: Settings, roles: ["admin"] },
];

/** Vibe Pack · menú lateral animado (colapsable en escritorio, drawer con resorte en celular). */
export function Sidebar({ rol, nombre }: { rol: Role; nombre: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false); // móvil
  const [collapsed, setCollapsed] = useState(false); // escritorio
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { try { setCollapsed(localStorage.getItem("sidebar") === "collapsed"); } catch {} }, []);
  const items = ITEMS.filter((i) => i.roles.includes(rol));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }
  function toggleCollapsed() {
    setCollapsed((c) => { try { localStorage.setItem("sidebar", c ? "open" : "collapsed"); } catch {} return !c; });
  }

  const nav = (compact: boolean) => (
    <LayoutGroup id={compact ? "nav-compact" : "nav-full"}>
      <ul className="flex flex-col gap-1">
        {items.map((item, idx) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <motion.li key={item.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * idx }}>
              <Link
                href={item.href}
                title={compact ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "press relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors",
                  active ? "text-white" : "text-beige hover:bg-white/10 hover:text-white",
                  compact && "justify-center px-0",
                )}
              >
                {active && (
                  <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl bg-red" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
                )}
                <Icon className="relative size-6 shrink-0" aria-hidden />
                {!compact && <span className="relative truncate">{item.label}</span>}
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </LayoutGroup>
  );

  const footer = (compact: boolean) => (
    <div className={cn("mt-auto flex flex-col gap-3 border-t border-white/10 pt-4", compact && "items-center")}>
      <Link href="/" className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-beige hover:bg-white/10 hover:text-white", compact && "justify-center px-0")} title="Ver sitio público">
        <Globe className="size-5" aria-hidden />{!compact && "Ver sitio público"}
      </Link>
      {!compact && (
        <div className="px-3 text-sm">
          <p className="font-display text-white">{nombre}</p>
          <p className="text-beige capitalize">{rol}</p>
        </div>
      )}
      <div className={cn("flex items-center gap-2", compact ? "flex-col" : "px-2")}>
        <ThemeToggle className="border-white/20 bg-white/10 text-white hover:bg-white/20" />
        <button type="button" onClick={logout} className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Cerrar sesión" title="Cerrar sesión">
          <LogOut className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior móvil */}
      <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-brown px-4 text-white lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label="Abrir menú" aria-expanded={open}>
          <Menu className="size-6" aria-hidden />
        </button>
        <Image src="/brand/rosinelda-logo.svg" alt="La Rosinelda" width={44} height={46} className="rounded-full bg-white p-0.5" priority />
        <ThemeToggle className="border-white/20 bg-white/10 text-white hover:bg-white/20" />
      </header>

      {/* Drawer móvil */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="no-print fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog" aria-modal="true" aria-label="Menú principal"
              className="no-print fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 bg-brown p-5 lg:hidden"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 320, damping: 32 }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.4, right: 0 }}
              onDragEnd={(_, info) => { if (info.offset.x < -80) setOpen(false); }}
            >
              <div className="flex items-center justify-between">
                <Image src="/brand/rosinelda-logo.svg" alt="La Rosinelda" width={64} height={66} className="rounded-full bg-white p-1" priority />
                <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10" aria-label="Cerrar menú"><X className="size-6" aria-hidden /></button>
              </div>
              <nav aria-label="Secciones del panel">{nav(false)}</nav>
              {footer(false)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Sidebar escritorio, colapsable con animación de ancho */}
      <motion.aside
        className="no-print sticky top-0 hidden h-dvh shrink-0 flex-col gap-6 overflow-hidden bg-brown p-4 lg:flex"
        animate={{ width: collapsed ? 84 : 264 }} initial={false} transition={{ type: "spring", stiffness: 260, damping: 30 }}
      >
        <div className={cn("flex items-center", collapsed ? "flex-col gap-3" : "justify-between")}>
          <Link href="/panel/pos" aria-label="Inicio del panel" className="flex items-center gap-3">
            <Image src="/brand/rosinelda-logo.svg" alt="La Rosinelda" width={collapsed ? 48 : 60} height={collapsed ? 50 : 62} className="rounded-full bg-white p-1" priority />
          </Link>
          <button type="button" onClick={toggleCollapsed} className="grid size-11 place-items-center rounded-full text-beige hover:bg-white/10 hover:text-white" aria-label={collapsed ? "Expandir menú" : "Contraer menú"}>
            {collapsed ? <PanelLeftOpen className="size-5" aria-hidden /> : <PanelLeftClose className="size-5" aria-hidden />}
          </button>
        </div>
        <nav aria-label="Secciones del panel">{nav(collapsed)}</nav>
        {footer(collapsed)}
      </motion.aside>
    </>
  );
}
