import { formatCompactCurrency, formatCurrency } from "@/lib/format";

export interface TrendPoint {
  key: string;
  label: string;
  revenue: number;
  profit: number;
  count: number;
}

const width = 640;
const height = 260;
const pad = { top: 26, right: 20, bottom: 38, left: 68 };
const chartWidth = width - pad.left - pad.right;
const chartHeight = height - pad.top - pad.bottom;

export function RevenueTrendChart({ data, currency = "USD" }: { data: TrendPoint[]; currency?: string }) {
  if (!data.length) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No trend data available.</p>;
  }

  const max = Math.max(...data.flatMap((point) => [point.revenue, point.profit]), 1);
  const step = data.length > 1 ? chartWidth / (data.length - 1) : 0;
  const x = (index: number) => pad.left + index * step;
  const y = (value: number) => pad.top + chartHeight - (value / max) * chartHeight;
  const linePath = (key: "revenue" | "profit") =>
    data.map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point[key])}`).join(" ");
  const areaPath = (key: "revenue" | "profit") =>
    `${linePath(key)} L ${x(data.length - 1)} ${pad.top + chartHeight} L ${x(0)} ${pad.top + chartHeight} Z`;

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-labelledby="revenue-trend-title revenue-trend-desc"
      >
        <title id="revenue-trend-title">Revenue and profit trend</title>
        <desc id="revenue-trend-desc">
          Monthly revenue and gross profit for the selected reporting period.
        </desc>

        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const value = max * (1 - fraction);
          const lineY = pad.top + chartHeight * fraction;
          return (
            <g key={fraction}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={lineY}
                y2={lineY}
                stroke="#e2e8f0"
                strokeDasharray={fraction === 1 ? undefined : "4 4"}
              />
              <text x={pad.left - 10} y={lineY + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
                {formatCompactCurrency(value, currency)}
              </text>
            </g>
          );
        })}

        <path d={areaPath("revenue")} fill="#4f46e5" fillOpacity={0.12} />
        <path d={areaPath("profit")} fill="#059669" fillOpacity={0.09} />
        <path d={linePath("revenue")} fill="none" stroke="#4f46e5" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <path d={linePath("profit")} fill="none" stroke="#059669" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

        {data.map((point, index) => (
          <g key={point.key}>
            <circle cx={x(index)} cy={y(point.revenue)} r={4} fill="#4f46e5">
              <title>{`${point.label}: ${formatCurrency(point.revenue, currency)} revenue`}</title>
            </circle>
            <circle cx={x(index)} cy={y(point.profit)} r={3.5} fill="#059669">
              <title>{`${point.label}: ${formatCurrency(point.profit, currency)} gross profit`}</title>
            </circle>
            <text x={x(index)} y={height - 12} textAnchor="middle" className="fill-slate-500 text-[11px]">
              {point.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 flex items-center justify-center gap-5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" aria-hidden="true" />
          Revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
          Gross profit
        </span>
      </figcaption>
    </figure>
  );
}
