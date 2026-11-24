import { statusLabel } from "@/lib/types";

const colors: Record<string, string> = {
  IN_STOCK: "#4f46e5",
  RESERVED: "#f59e0b",
  SOLD: "#94a3b8",
};

export function InventoryMixChart({ data }: { data: { status: string; count: number }[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  if (!total) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No vehicles in inventory.</p>;
  }

  return (
    <figure className="w-full">
      <svg viewBox="0 0 240 200" className="mx-auto h-auto w-full max-w-[260px]" role="img" aria-labelledby="inventory-mix-title">
        <title id="inventory-mix-title">Vehicle inventory by status</title>
        <g transform="rotate(-90 120 100)">
          <circle cx="120" cy="100" r={radius} fill="none" stroke="#f1f5f9" strokeWidth={20} />
          {data.map((item) => {
            const fraction = item.count / total;
            const dash = fraction * circumference;
            const segment = (
              <circle
                key={item.status}
                cx="120"
                cy="100"
                r={radius}
                fill="none"
                stroke={colors[item.status] ?? "#64748b"}
                strokeWidth={20}
                strokeDasharray={`${Math.max(dash - 3, 0)} ${circumference}`}
                strokeDashoffset={-offset}
                strokeLinecap="round"
              >
                <title>{`${statusLabel[item.status] ?? item.status}: ${item.count}`}</title>
              </circle>
            );
            offset += dash;
            return segment;
          })}
        </g>
        <text x="120" y="96" textAnchor="middle" className="fill-slate-900 text-[28px] font-semibold">
          {total}
        </text>
        <text x="120" y="116" textAnchor="middle" className="fill-slate-500 text-[11px]">
          vehicles
        </text>
      </svg>
      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        {data.map((item) => (
          <span key={item.status} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: colors[item.status] ?? "#64748b" }}
              aria-hidden="true"
            />
            {statusLabel[item.status] ?? item.status} ({item.count})
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
