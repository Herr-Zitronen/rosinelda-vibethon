export default function Loading() {
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_380px]" aria-busy="true" aria-label="Cargando punto de venta">
      <div>
        <div className="skeleton mb-3 h-12" />
        <div className="mb-4 flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-11 w-24" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton h-44" />
          ))}
        </div>
      </div>
      <div className="skeleton hidden h-[70vh] md:block" />
    </div>
  );
}
