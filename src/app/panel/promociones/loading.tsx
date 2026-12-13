import { Skeleton } from "../catalogo/ui";

export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando promociones">
      <Skeleton className="h-10 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64" />)}</div>
    </div>
  );
}
