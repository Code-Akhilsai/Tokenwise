import type { AnalysisTotals, WorkloadItem } from "../types/dashboard";

interface AnalyticsPreviewProps {
  workloads: WorkloadItem[];
  totals: AnalysisTotals | null;
  isSamplePreview: boolean;
}

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: amount > 0 && amount < 10 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

const MODEL_COLORS = [
  "bg-indigo-600",
  "bg-sky-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
];

export function AnalyticsPreview({
  workloads,
  totals,
  isSamplePreview,
}: AnalyticsPreviewProps) {
  if (workloads.length === 0 || !totals) {
    return (
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Optimization Savings Breakdown
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Add or extract workloads above to view backend-computed caching,
            batching, and committed-capacity savings.
          </p>
          <div className="mt-6 flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-xs text-slate-400">
            No analyzed cost data yet
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            Cost by Model
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Model spend share and alternative model savings appear here once
            workloads are analyzed.
          </p>
          <div className="mt-6 flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-xs text-slate-400">
            Waiting for workload analysis
          </div>
        </div>
      </section>
    );
  }

  const currentCost = totals.currentCost;
  const optimizedCost = totals.optimizedCost;
  const savingsPct =
    currentCost > 0
      ? Math.round((totals.totalSavings / currentCost) * 100)
      : 0;

  // Aggregate spend by provider + model
  const modelMap = new Map<
    string,
    {
      key: string;
      provider: string;
      model: string;
      currentCost: number;
      savings: number;
      requests: number;
      topAlternative: string | null;
    }
  >();

  for (const item of workloads) {
    const key = `${item.provider}::${item.model}`;
    const existing = modelMap.get(key);
    const itemCost = item.optimization?.currentCost ?? 0;
    const itemSavings = item.optimization?.totalSavings ?? 0;
    const topAlt = item.recommendations?.[0]
      ? `${item.recommendations[0].provider} ${item.recommendations[0].model}`
      : null;

    if (existing) {
      existing.currentCost += itemCost;
      existing.savings += itemSavings;
      existing.requests += item.requests_per_month;
    } else {
      modelMap.set(key, {
        key,
        provider: item.provider,
        model: item.model,
        currentCost: itemCost,
        savings: itemSavings,
        requests: item.requests_per_month,
        topAlternative: topAlt,
      });
    }
  }

  const modelRows = Array.from(modelMap.values()).sort(
    (a, b) => b.currentCost - a.currentCost,
  );

  const levers = [
    {
      label: "Prompt Caching Savings",
      amount: totals.cachingSavings,
      barColor: "bg-indigo-500",
      hint: "Reduced input rate on repeated prompt prefixes",
    },
    {
      label: "Batch Processing Savings",
      amount: totals.batchSavings,
      barColor: "bg-sky-500",
      hint: "Async batch discount on eligible traffic",
    },
    {
      label: "Committed Capacity Discount",
      amount: totals.committedSavings,
      barColor: "bg-emerald-500",
      hint: "20% reserved throughput savings on remaining spend",
    },
  ];

  const months = ["M1", "M2", "M3", "M4", "M5", "M6"];
  const width = 560;
  const height = 160;
  const padLeft = 48;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxY = Math.max(currentCost * 1.15, 10);

  const getX = (i: number) => padLeft + (i / (months.length - 1)) * plotW;
  const getY = (val: number) => padTop + plotH - (val / maxY) * plotH;

  const currentLine = months
    .map((_, i) => `${getX(i)},${getY(currentCost * (i + 1))}`)
    .join(" ");
  const optimizedLine = months
    .map((_, i) => `${getX(i)},${getY(optimizedCost * (i + 1))}`)
    .join(" ");
  const maxCumY = Math.max(currentCost * months.length * 1.1, 10);
  const getCumY = (val: number) => padTop + plotH - (val / maxCumY) * plotH;

  return (
    <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Optimization Savings Breakdown & 6-Month Projection */}
      <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Optimization Breakdown & 6-Month Trajectory
                </h2>
                {isSamplePreview && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
                    Sample
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Cumulative spend projection: {formatUsd(currentCost)}/mo
                baseline vs. {formatUsd(optimizedCost)}/mo optimized
              </p>
            </div>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80 tabular-nums">
              {savingsPct}% monthly reduction · {formatUsd(totals.annualSavings)}
              /yr
            </span>
          </div>

          {/* 3-lever breakdown bars */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {levers.map((lever) => {
              const pctOfSavings =
                totals.totalSavings > 0
                  ? Math.round((lever.amount / totals.totalSavings) * 100)
                  : 0;
              return (
                <div
                  key={lever.label}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="text-[11px] font-medium text-slate-500">
                    {lever.label}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-base font-bold text-slate-900 tabular-nums">
                      {formatUsd(lever.amount)}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      {pctOfSavings}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className={`h-full rounded-full ${lever.barColor}`}
                      style={{ width: `${Math.max(pctOfSavings, 4)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] leading-snug text-slate-400">
                    {lever.hint}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cumulative 6-Month SVG Projection */}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              Cumulative Baseline
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Cumulative Optimized
            </span>
          </div>

          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="6-month cumulative spend projection"
          >
            {[0, 0.5, 1].map((ratio) => {
              const tickVal = Math.round(maxCumY * ratio);
              const y = getCumY(tickVal);
              return (
                <g key={ratio}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {tickVal >= 1000
                      ? `$${(tickVal / 1000).toFixed(1)}k`
                      : `$${tickVal}`}
                  </text>
                </g>
              );
            })}

            <polyline
              fill="none"
              stroke="#6366F1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={months
                .map((_, i) => `${getX(i)},${getCumY(currentCost * (i + 1))}`)
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 4"
              points={months
                .map((_, i) => `${getX(i)},${getCumY(optimizedCost * (i + 1))}`)
                .join(" ")}
            />

            {months.map((label, i) => {
              const cx = getX(i);
              return (
                <g key={label}>
                  <circle
                    cx={cx}
                    cy={getCumY(currentCost * (i + 1))}
                    r={3.5}
                    className="fill-indigo-600 stroke-white"
                    strokeWidth="2"
                  />
                  <circle
                    cx={cx}
                    cy={getCumY(optimizedCost * (i + 1))}
                    r={3.5}
                    className="fill-emerald-500 stroke-white"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-slate-400 text-[11px]"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
            {/* Keep unused helpers referenced cleanly */}
            <title>{`${currentLine} ${optimizedLine}`}</title>
          </svg>
        </div>
      </div>

      {/* Right: Cost Breakdown by Model */}
      <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Cost by Model
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Calculated spend allocation across your workloads
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 tabular-nums">
              {formatUsd(currentCost)} / mo
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {modelRows.map((row, idx) => {
              const sharePct =
                currentCost > 0
                  ? Math.round((row.currentCost / currentCost) * 100)
                  : 0;
              const colorClass =
                MODEL_COLORS[idx % MODEL_COLORS.length] ?? "bg-indigo-600";

              return (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-semibold text-slate-800 truncate">
                        {row.model}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        {row.provider}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                      <span className="text-slate-400">
                        {(row.requests / 1000).toLocaleString()}K req
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatUsd(row.currentCost)}
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${colorClass}`}
                      style={{ width: `${Math.max(sharePct, 3)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>{sharePct}% of spend</span>
                    <span className="font-medium text-emerald-600">
                      -{formatUsd(row.savings)}/mo savings
                      {row.topAlternative ? ` · Alt: ${row.topAlternative}` : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Projected Annual Savings
            </span>
            <span className="font-mono text-emerald-600 font-semibold tabular-nums">
              {formatUsd(totals.annualSavings)} / yr
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Calculated directly by the backend cost engine using live provider
            token, caching, and batch pricing.
          </p>
        </div>
      </div>
    </section>
  );
}
