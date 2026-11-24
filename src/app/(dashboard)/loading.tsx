export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-[var(--radius-card)] bg-muted" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-[var(--radius-card)] bg-muted" />
    </div>
  );
}
