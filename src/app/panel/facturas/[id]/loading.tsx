export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl space-y-4" aria-busy="true">
      <div className="skeleton h-12 w-64" />
      <div className="skeleton h-96 w-full" />
    </div>
  );
}
