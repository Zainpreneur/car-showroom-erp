import { formatCurrency } from "@/lib/format";

export function ExpenseBreakdownChart({
  data,
  currency = "USD",
}: {
  data: { category: string; amount: number }[];
  currency?: string;
}) {
  if (!data.length) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No expense data available.</p>;
  }

  const max = Math.max(...data.map((item) => item.amount), 1);
  const rowHeight = Math.max(34, Math.min(52, 260 / data.length));
  const height = data.length * rowHeight + 28;
  const labelWidth = 110;
  const barWidth = 420;

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 600 ${height}`}
        className="h-auto w-full"
        role="img"
        aria-labelledby="expense-breakdown-title"
      >
        <title id="expense-breakdown-title">Expenses by category</title>
        {data.map((item, index) => {
          const y = 18 + index * rowHeight;
          const width = Math.max((item.amount / max) * barWidth, 2);
          return (
            <g key={item.category}>
              <text x={labelWidth - 10} y={y + 16} textAnchor="end" className="fill-slate-600 text-[12px]">
                {item.category}
              </text>
              <rect x={labelWidth} y={y} width={barWidth} height={20} rx={5} fill="#f1f5f9" />
              <rect x={labelWidth} y={y} width={width} height={20} rx={5} fill="#f59e0b">
                <title>{`${item.category}: ${formatCurrency(item.amount, currency)}`}</title>
              </rect>
              <text x={labelWidth + barWidth + 10} y={y + 16} className="fill-slate-600 text-[11px] tabular-nums">
                {formatCurrency(item.amount, currency)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
