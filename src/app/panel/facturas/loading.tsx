export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-4" aria-busy="true">
      <div className="skeleton h-10 w-48" />
      <div className="skeleton h-12 w-full" />
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14 w-full" />)}
    </div>
  );
}
