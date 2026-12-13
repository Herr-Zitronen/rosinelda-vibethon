import { Skeleton } from "../catalogo/ui";

export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando inventario">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  );
}
