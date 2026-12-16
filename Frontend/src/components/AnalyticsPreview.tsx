import { useState } from "react";
import {
  MODEL_BREAKDOWN,
  SPEND_SERIES_BY_RANGE,
} from "../data/mockDashboardData";
import type { TimeRange } from "../types/dashboard";

const RANGE_LABELS: { id: TimeRange; label: string }[] = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
];

export function AnalyticsPreview() {
  const [range, setRange] = useState<TimeRange>("90d");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = SPEND_SERIES_BY_RANGE[range];
  const maxVal = Math.max(...series.map((d) => d.currentSpend)) * 1.15;

  // SVG chart geometry
  const width = 580;
  const height = 220;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index: number) => {
    if (series.length <= 1) return padLeft;
    return padLeft + (index / (series.length - 1)) * plotW;
  };

  const getY = (value: number) => {
    return padTop + plotH - (value / maxVal) * plotH;
  };

  const currentLinePoints = series
    .map((pt, i) => `${getX(i)},${getY(pt.currentSpend)}`)
    .join(" ");

  const optimizedLinePoints = series
    .map((pt, i) => `${getX(i)},${getY(pt.optimizedSpend)}`)
    .join(" ");

  const currentAreaPath = `M ${getX(0)},${padTop + plotH} L ${series
    .map((pt, i) => `${getX(i)},${getY(pt.currentSpend)}`)
    .join(" L ")} L ${getX(series.length - 1)},${padTop + plotH} Z`;

  const optimizedAreaPath = `M ${getX(0)},${padTop + plotH} L ${series
    .map((pt, i) => `${getX(i)},${getY(pt.optimizedSpend)}`)
    .join(" L ")} L ${getX(series.length - 1)},${padTop + plotH} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(maxVal * ratio)
  );

  const totalCurrent = series.reduce((acc, p) => acc + p.currentSpend, 0);
  const totalOptimized = series.reduce((acc, p) => acc + p.optimizedSpend, 0);
  const totalSaved = totalCurrent - totalOptimized;

  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : null;

  return (
    <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Spend vs Optimized Forecast Chart */}
      <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Spend & Optimization Forecast
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Projected baseline API spend vs. TokenWise routed spend
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
              {RANGE_LABELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setRange(item.id);
                    setHoveredIdx(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    range === item.id
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Legend & hover summary */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50/80 px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                Current Spend
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Optimized Spend
              </span>
            </div>

            <div className="font-mono text-xs text-slate-600 tabular-nums">
              {activePoint ? (
                <span>
                  <strong className="text-slate-900">{activePoint.label}:</strong>{" "}
                  ${activePoint.currentSpend.toLocaleString()} →{" "}
                  <span className="font-semibold text-emerald-600">
                    ${activePoint.optimizedSpend.toLocaleString()}
                  </span>{" "}
                  ({activePoint.requestsK}K req)
                </span>
              ) : (
                <span>
                  Period savings:{" "}
                  <strong className="text-emerald-600">
                    ${totalSaved.toLocaleString()}
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Interactive SVG Chart */}
        <div className="mt-4 w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="Spend and optimization forecast chart"
          >
            <defs>
              <linearGradient id="tw-spend-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="tw-opt-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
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
                    ${tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
                  </text>
                </g>
              );
            })}

            {/* Areas */}
            <path d={currentAreaPath} fill="url(#tw-spend-area)" />
            <path d={optimizedAreaPath} fill="url(#tw-opt-area)" />

            {/* Lines */}
            <polyline
              fill="none"
              stroke="#6366F1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={currentLinePoints}
            />
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 4"
              points={optimizedLinePoints}
            />

            {/* Hover vertical guide */}
            {hoveredIdx !== null && (
              <line
                x1={getX(hoveredIdx)}
                y1={padTop}
                x2={getX(hoveredIdx)}
                y2={padTop + plotH}
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            )}

            {/* Data points & hit columns */}
            {series.map((pt, i) => {
              const cx = getX(i);
              const cyCurrent = getY(pt.currentSpend);
              const cyOpt = getY(pt.optimizedSpend);
              const isHovered = hoveredIdx === i;

              return (
                <g key={pt.label}>
                  <text
                    x={cx}
                    y={height - 8}
                    textAnchor="middle"
                    className={`text-[11px] ${
                      isHovered
                        ? "fill-slate-900 font-semibold"
                        : "fill-slate-400"
                    }`}
                  >
                    {pt.label}
                  </text>

                  <circle
                    cx={cx}
                    cy={cyCurrent}
                    r={isHovered ? 5 : 3.5}
                    className="fill-indigo-600 stroke-white"
                    strokeWidth="2"
                  />
                  <circle
                    cx={cx}
                    cy={cyOpt}
                    r={isHovered ? 5 : 3.5}
                    className="fill-emerald-500 stroke-white"
                    strokeWidth="2"
                  />

                  {/* Invisible hover target */}
                  <rect
                    x={cx - plotW / (series.length * 2)}
                    y={padTop}
                    width={plotW / series.length}
                    height={plotH + 20}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Right: Model Spend & Savings Breakdown */}
      <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Cost by Model
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Monthly allocation & savings headroom
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 tabular-nums">
              $4,820 / mo
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {MODEL_BREAKDOWN.map((item) => (
              <div key={item.model} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-semibold text-slate-800 truncate">
                      {item.model}
                    </span>
                    <span className="hidden sm:inline rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      {item.provider}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <span className="text-slate-400">{item.requestsLabel}</span>
                    <span className="font-semibold text-slate-900">
                      ${item.monthlySpend.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.colorClass}`}
                    style={{ width: `${item.sharePercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>{item.sharePercent}% of total spend</span>
                  <span className="font-medium text-emerald-600">
                    Save ~${item.savingsOpportunity}/mo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analytics insight footer */}
        <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Top Optimization Lever
            </span>
            <span className="font-mono text-emerald-600 font-semibold">
              -40.2% avg
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            75% of your bill is concentrated on{" "}
            <code className="rounded bg-white px-1 py-0.5 text-[11px] text-slate-700 ring-1 ring-slate-200">
              claude-3.7-sonnet
            </code>{" "}
            and{" "}
            <code className="rounded bg-white px-1 py-0.5 text-[11px] text-slate-700 ring-1 ring-slate-200">
              gpt-4o
            </code>
            . Tiered fallback routing unlocks immediate savings.
          </p>
        </div>
      </div>
    </section>
  );
}
