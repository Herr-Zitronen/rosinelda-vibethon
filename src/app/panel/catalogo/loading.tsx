import { Skeleton } from "./ui";

export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando catálogo">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-12 w-full" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />)}
      </div>
    </div>
  );
}
