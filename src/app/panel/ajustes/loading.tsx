import { Skeleton } from "../catalogo/ui";

export default function Loading() {
  return (
    <div className="max-w-2xl space-y-4" aria-busy="true" aria-label="Cargando ajustes">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
