"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { animate, useReducedMotion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { formatMoney } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import type { getDashboard } from "@/server/reports";

type Data = Awaited<ReturnType<typeof getDashboard>>;
type Day = { dayStart: string; totalCents: number; count: number };

const REFRESH_MS = 20_000;
const FIRST_HOUR = 8;
const LAST_HOUR = 21;
const TZ = "America/Guayaquil";

const METHODS: { key: string; label: string; bar: string }[] = [
  { key: "efectivo", label: "Efectivo", bar: "bg-brown-light dark:bg-beige" },
  { key: "tarjeta", label: "Tarjeta", bar: "bg-red dark:bg-red" },
  { key: "transferencia", label: "Transferencia", bar: "bg-sky" },
];

const card = "rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm";
const link = "inline-flex min-h-11 items-center font-semibold text-red underline underline-offset-2 dark:text-yellow";

function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(shown, value, { duration: 0.8, ease: "easeOut", onUpdate: setShown });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);
  return <>{format(Math.round(shown))}</>;
}

function Kpi({ label, value, format, alert }: { label: string; value: number; format: (n: number) => string; alert?: boolean }) {
  return (
    <div className={cn(card, "flex flex-col justify-between gap-2", alert && "border-red")}>
      <p className="text-sm font-semibold text-fg-muted">{label}</p>
      <p className={cn("font-display text-3xl font-bold tabular-nums", alert && "text-red dark:text-yellow")}>
        <CountUp value={value} format={format} />
      </p>
    </div>
  );
}

function Empty({ children, href, cta }: { children: React.ReactNode; href?: string; cta?: string }) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-xl bg-surface-2 p-4 text-sm text-fg-muted">
      <p>{children}</p>
      {href && cta && <Link href={href} className={link}>{cta}</Link>}
    </div>
  );
}

const EMPTY_SALES = <Empty href="/panel/pos" cta="Ir al punto de venta">Aún no hay ventas hoy — registra la primera en el punto de venta.</Empty>;

function HourChart({ byHour }: { byHour: Data["byHour"] }) {
  const shown = byHour.filter((h) => h.hour >= FIRST_HOUR && h.hour <= LAST_HOUR);
  const outside = byHour.filter((h) => h.hour < FIRST_HOUR || h.hour > LAST_HOUR);
  const outsideCents = outside.reduce((a, h) => a + h.totalCents, 0);
  const max = Math.max(...shown.map((h) => h.totalCents), 1);
  const total = byHour.reduce((a, h) => a + h.count, 0);
  return (
    <section className={cn(card, "sm:col-span-2")} aria-labelledby="h-hora">
      <h2 id="h-hora" className="text-lg font-bold">Ventas por hora (hoy)</h2>
      {total === 0 ? <div className="mt-3">{EMPTY_SALES}</div> : (
        <>
          <div className="mt-4 flex h-48 items-end gap-1 sm:gap-2" role="group" aria-label="Gráfico de ventas por hora, de 8:00 a 21:00">
            {shown.map((h) => (
              <div key={h.hour} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <div
                  tabIndex={0}
                  role="img"
                  aria-label={`${h.hour}:00, ${h.count} ${h.count === 1 ? "venta" : "ventas"}, ${formatMoney(h.totalCents)}`}
                  title={`${h.hour}:00 · ${h.count} ventas · ${formatMoney(h.totalCents)}`}
                  className="w-full rounded-t-md bg-red transition-[height] duration-500 hover:opacity-80 dark:bg-yellow"
                  style={{ height: h.totalCents > 0 ? `${Math.max((h.totalCents / max) * 100, 3)}%` : "2px", opacity: h.totalCents > 0 ? 1 : 0.35 }}
                />
                <span className="text-[13px] tabular-nums text-fg-muted sm:text-[13px]" aria-hidden="true">{h.hour}</span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-[13px] text-fg-muted">Horas del día (8–21). Pasa el cursor o enfoca una barra para ver el detalle.</p>
          {outsideCents > 0 && <p className="mt-1 text-[13px] text-fg-muted">Fuera de este horario: {formatMoney(outsideCents)}.</p>}
          <table className="sr-only">
            <caption>Ventas por hora de hoy</caption>
            <thead><tr><th>Hora</th><th>Ventas</th><th>Total</th></tr></thead>
            <tbody>
              {byHour.filter((h) => h.count > 0).map((h) => (
                <tr key={h.hour}><td>{h.hour}:00</td><td>{h.count}</td><td>{formatMoney(h.totalCents)}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

function PaymentCard({ data }: { data: Data }) {
  const rows = [
    ...METHODS.map((m) => ({ ...m, ...(data.byPaymentMethod.find((r) => r.metodo === m.key) ?? { totalCents: 0, count: 0 }) })),
    ...data.byPaymentMethod
      .filter((r) => !METHODS.some((m) => m.key === r.metodo))
      .map((r) => ({ key: r.metodo, label: r.metodo, bar: "bg-brown", totalCents: r.totalCents, count: r.count })),
  ];
  const sum = rows.reduce((a, r) => a + r.totalCents, 0);
  return (
    <section className={card} aria-labelledby="h-pago">
      <h2 id="h-pago" className="text-lg font-bold">Total por forma de pago</h2>
      {sum === 0 ? <div className="mt-3">{EMPTY_SALES}</div> : (
        <>
          <ul className="mt-4 space-y-4">
            {rows.map((r) => (
              <li key={r.key}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold capitalize">{r.label}</span>
                  <span className="tabular-nums">{formatMoney(r.totalCents)} <span className="text-fg-muted">· {r.count} {r.count === 1 ? "pago" : "pagos"}</span></span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${r.label}: ${Math.round((r.totalCents / sum) * 100)}% del total`}>
                  <div className={cn("h-full rounded-full transition-[width] duration-500", r.bar)} style={{ width: `${(r.totalCents / sum) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-border pt-3 text-sm font-semibold tabular-nums">Suma: {formatMoney(sum)}</p>
        </>
      )}
    </section>
  );
}

function TopProducts({ items }: { items: Data["topProducts"] }) {
  const max = Math.max(...items.map((p) => p.cantidad), 1);
  return (
    <section className={card} aria-labelledby="h-top">
      <h2 id="h-top" className="text-lg font-bold">Productos más vendidos hoy</h2>
      {items.length === 0 ? <div className="mt-3">{EMPTY_SALES}</div> : (
        <ol className="mt-4 space-y-3">
          {items.map((p, i) => (
            <li key={p.productId}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="min-w-0 truncate font-semibold"><span className="mr-2 text-fg-muted">{i + 1}.</span>{p.nombre}</span>
                <span className="shrink-0 tabular-nums">{p.cantidad} u · {formatMoney(p.totalCents)}</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <div className="h-full rounded-full bg-brown-light transition-[width] duration-500 dark:bg-beige" style={{ width: `${(p.cantidad / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function LowStock({ items }: { items: Data["lowStock"] }) {
  return (
    <section className={card} aria-labelledby="h-stock">
      <h2 id="h-stock" className="text-lg font-bold">Insumos con stock bajo</h2>
      {items.length === 0 ? <div className="mt-3"><Empty>Todo el inventario está sobre el mínimo.</Empty></div> : (
        <ul className="mt-4 divide-y divide-border">
          {items.map((i) => {
            const repo = Math.max(i.stockMinimo * 2 - i.stock, 0);
            return (
              <li key={i.id} className="py-2 text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">{i.nombre}</span>
                  <span className="tabular-nums font-semibold text-red dark:text-yellow">{i.stock}/{i.stockMinimo} {i.unidad}</span>
                </div>
                <p className="text-fg-muted">Reposición sugerida: {repo} {i.unidad}</p>
              </li>
            );
          })}
        </ul>
      )}
      <Link href="/panel/inventario" className={cn(link, "mt-3")}>Ver inventario</Link>
    </section>
  );
}

function Helado({ data, isAdmin }: { data: Data; isAdmin: boolean }) {
  const h = data.heladoDelDia;
  return (
    <section className="grid gap-4 sm:col-span-2 lg:grid-cols-2 xl:col-span-3" aria-label="Helado del día y sabores para impulsar">
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-yellow p-5 text-brown sm:flex-row sm:items-center">
        {h ? (
          <>
            {h.imagenUrl && (
              <Image src={h.imagenUrl} alt={h.nombre} width={160} height={160} className="size-32 shrink-0 rounded-[20px] object-cover sm:size-40" />
            )}
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide">Helado del día</h2>
              <p className="font-display text-3xl font-bold">{h.nombre}</p>
              <p className="mt-1 font-semibold">{h.cantidad} {h.cantidad === 1 ? "unidad vendida" : "unidades vendidas"} en los últimos 7 días</p>
              <p className="mt-2 text-sm">Calculado con los sabores más vendidos de los últimos 7 días.</p>
            </div>
          </>
        ) : (
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide">Helado del día</h2>
            <p className="mt-1">Aún no hay ventas de sabores en los últimos 7 días para elegirlo.</p>
          </div>
        )}
      </div>
      <div className={card}>
        <h2 className="text-lg font-bold">Sabores para impulsar</h2>
        {data.slowFlavors.length === 0 ? <div className="mt-3"><Empty>No hay sabores activos en el catálogo.</Empty></div> : (
          <ul className="mt-3 divide-y divide-border">
            {data.slowFlavors.map((f) => (
              <li key={f.productId} className="py-2 text-sm">
                <p className="font-semibold">{f.nombre} <span className="font-normal text-fg-muted">· {f.cantidad} u en 7 días</span></p>
                <p className="text-fg-muted">Crea una promo 2x1 de {f.nombre}</p>
              </li>
            ))}
          </ul>
        )}
        {isAdmin && <Link href="/panel/promociones" className={cn(link, "mt-2")}>Crear promoción</Link>}
      </div>
    </section>
  );
}

function Sparkline({ days }: { days: Day[] }) {
  const max = Math.max(...days.map((d) => d.totalCents), 1);
  const W = 280, H = 80, P = 6;
  const pts = days.map((d, i) => [P + (i * (W - 2 * P)) / 6, H - P - (d.totalCents / max) * (H - 2 * P)] as const);
  const label = (d: Day) => new Intl.DateTimeFormat("es-EC", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(new Date(new Date(d.dayStart).getTime() + 12 * 3600_000));
  const any = days.some((d) => d.totalCents > 0);
  return (
    <section className={card} aria-labelledby="h-7">
      <h2 id="h-7" className="text-lg font-bold">Ventas de los últimos 7 días</h2>
      {!any ? <div className="mt-3">{EMPTY_SALES}</div> : (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full text-red dark:text-yellow" role="img" aria-label={`Tendencia de ventas de 7 días: ${days.map((d) => `${label(d)} ${formatMoney(d.totalCents)}`).join(", ")}`}>
            <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 6 ? 4.5 : 3} fill="currentColor" />)}
          </svg>
          <div className="mt-1 flex justify-between text-[13px] text-fg-muted" aria-hidden="true">
            <span>{label(days[0])}</span><span>Hoy: {formatMoney(days[6].totalCents)}</span>
          </div>
          <table className="sr-only">
            <caption>Total vendido por día</caption>
            <thead><tr><th>Día</th><th>Ventas</th><th>Total</th></tr></thead>
            <tbody>{days.map((d) => <tr key={d.dayStart}><td>{label(d)}</td><td>{d.count}</td><td>{formatMoney(d.totalCents)}</td></tr>)}</tbody>
          </table>
        </>
      )}
    </section>
  );
}

export function DashboardView({ nombre, isAdmin, data, last7, fetchedAt }: { nombre: string; isAdmin: boolean; data: Data; last7: Day[]; fetchedAt: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [now, setNow] = useState(fetchedAt);
  const refresh = () => start(() => router.refresh());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const t = setInterval(() => start(() => router.refresh()), REFRESH_MS);
    return () => clearInterval(t);
  }, [router]);

  const secs = Math.max(0, Math.floor((now - fetchedAt) / 1000));
  const date = new Intl.DateTimeFormat("es-EC", { timeZone: TZ, dateStyle: "full" }).format(new Date(fetchedAt));
  const { today } = data;
  const avg = today.salesCount > 0 ? Math.round(today.totalCents / today.salesCount) : 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Hola, {nombre}</h1>
          <p className="text-fg-muted first-letter:uppercase">{date}</p>
        </div>
        <div className="flex items-center gap-3 text-sm text-fg-muted">
          <span aria-live="off">Actualizado hace {secs}s</span>
          <button
            type="button"
            onClick={refresh}
            disabled={pending}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 font-semibold text-fg hover:bg-surface-2 disabled:opacity-60"
          >
            <RefreshCw className={cn("size-4", pending && "animate-spin")} aria-hidden="true" />
            {pending ? "Actualizando…" : "Actualizar"}
          </button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Ventas de hoy" value={today.salesCount} format={(n) => String(n)} />
        <Kpi label="Total vendido hoy" value={today.totalCents} format={formatMoney} />
        <Kpi label="Ticket promedio" value={avg} format={formatMoney} />
        <Kpi label="IVA cobrado" value={today.ivaCents} format={formatMoney} />
        <Kpi label="Pagos rechazados hoy" value={data.rejectedPayments} format={(n) => String(n)} alert={data.rejectedPayments > 0} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Helado data={data} isAdmin={isAdmin} />
        <HourChart byHour={data.byHour} />
        <PaymentCard data={data} />
        <TopProducts items={data.topProducts} />
        <LowStock items={data.lowStock} />
        <Sparkline days={last7} />
      </div>
    </div>
  );
}
