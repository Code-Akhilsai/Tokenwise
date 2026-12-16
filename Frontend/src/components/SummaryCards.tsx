import type { ReactNode } from "react";
import type { SummaryMetric } from "../types/dashboard";
import { ActivityIcon, CpuIcon, PricingIcon, ZapIcon } from "./Icons";

interface SummaryCardsProps {
  metrics: SummaryMetric[];
}

const ACCENT_STYLES: Record<
  SummaryMetric["accent"],
  { iconBg: string; iconText: string; topBar: string }
> = {
  indigo: {
    iconBg: "bg-indigo-50 ring-indigo-100",
    iconText: "text-indigo-600",
    topBar: "from-indigo-500 to-sky-400",
  },
  emerald: {
    iconBg: "bg-emerald-50 ring-emerald-100",
    iconText: "text-emerald-600",
    topBar: "from-emerald-500 to-teal-400",
  },
  sky: {
    iconBg: "bg-sky-50 ring-sky-100",
    iconText: "text-sky-600",
    topBar: "from-sky-500 to-cyan-400",
  },
  violet: {
    iconBg: "bg-violet-50 ring-violet-100",
    iconText: "text-violet-600",
    topBar: "from-violet-500 to-indigo-400",
  },
};

const DELTA_STYLES: Record<SummaryMetric["deltaTone"], string> = {
  positive: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  negative: "bg-amber-50 text-amber-700 ring-amber-200/70",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200/70",
};

function getMetricIcon(id: string, className: string): ReactNode {
  switch (id) {
    case "spend":
      return <PricingIcon className={className} />;
    case "savings":
      return <ZapIcon className={className} />;
    case "requests":
      return <ActivityIcon className={className} />;
    default:
      return <CpuIcon className={className} />;
  }
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
  return (
    <section aria-label="Key metrics summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const accent = ACCENT_STYLES[metric.accent];
          return (
            <div
              key={metric.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md"
            >
              <div
                className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${accent.topBar} opacity-75 transition-opacity group-hover:opacity-100`}
              />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {metric.label}
                  </p>
                  <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-[28px]">
                    {metric.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                >
                  {getMetricIcon(metric.id, `h-5 w-5 ${accent.iconText}`)}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500 truncate">
                  {metric.sublabel}
                </span>
                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                    DELTA_STYLES[metric.deltaTone]
                  }`}
                >
                  {metric.delta}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
