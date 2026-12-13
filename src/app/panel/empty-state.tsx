import type { ComponentType, ReactNode } from "react";

/** Estado vacío del panel: icono en círculo beige suave, mensaje y una acción útil. */
export function EmptyState({ icon: Icon, title, hint, action, className = "" }: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string; hint?: string; action?: ReactNode; className?: string;
}) {
  return (
    <div role="status" className={`flex flex-col items-center gap-2 rounded-[20px] border border-dashed border-border bg-surface px-6 py-10 text-center ${className}`}>
      <span className="grid size-16 place-items-center rounded-full bg-beige/30 text-brown-light dark:text-beige">
        <Icon className="size-7" aria-hidden />
      </span>
      <p className="font-display text-xl font-bold text-fg">{title}</p>
      {hint && <p className="max-w-sm text-[15px] text-fg-muted">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
