import { formatCurrency } from "@/lib/format";

const colors = ["#4f46e5", "#6366f1", "#818cf8", "#a5b4fc", "#c7d2fe"];

export function PerformanceChart({
  data,
  currency = "USD",
}: {
  data: { name: string; revenue: number; count: number; profit: number }[];
  currency?: string;
}) {
  if (!data.length) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No performance data available.</p>;
  }

  const max = Math.max(...data.map((item) => item.revenue), 1);
  const rowHeight = Math.max(42, Math.min(58, 280 / data.length));
  const height = data.length * rowHeight + 28;
  const labelWidth = 130;
  const barWidth = 400;

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 600 ${height}`}
        className="h-auto w-full"
        role="img"
        aria-labelledby="performance-chart-title"
      >
        <title id="performance-chart-title">Revenue by salesperson</title>
        {data.map((item, index) => {
          const y = 16 + index * rowHeight;
          const width = Math.max((item.revenue / max) * barWidth, 2);
          return (
            <g key={item.name}>
              <text x={labelWidth - 12} y={y + 18} textAnchor="end" className="fill-slate-600 text-[12px]">
                {item.name}
              </text>
              <rect x={labelWidth} y={y} width={barWidth} height={26} rx={6} fill="#f1f5f9" />
              <rect
                x={labelWidth}
                y={y}
                width={width}
                height={26}
                rx={6}
                fill={colors[index % colors.length]}
              >
                <title>{`${item.name}: ${formatCurrency(item.revenue, currency)} from ${item.count} sale(s)`}</title>
              </rect>
              <text x={labelWidth + barWidth + 10} y={y + 18} className="fill-slate-600 text-[11px] tabular-nums">
                {formatCurrency(item.revenue, currency)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
