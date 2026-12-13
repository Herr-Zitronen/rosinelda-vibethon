export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando panel de gestión">
      <div className="skeleton h-16 w-full max-w-md" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton h-28" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-64" />)}
      </div>
    </div>
  );
}
