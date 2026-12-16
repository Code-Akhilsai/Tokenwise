import type { WorkloadItem } from "../types/dashboard";
import {
  ArrowRightIcon,
  CpuIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  WorkloadsIcon,
  ZapIcon,
} from "./Icons";

interface WorkloadSectionProps {
  workloads: WorkloadItem[];
  onOpenAddModal: () => void;
  onLoadSampleWorkloads: () => void;
  onClearWorkloads: () => void;
  onRemoveWorkload: (id: string) => void;
}

const STATUS_BADGE: Record<
  WorkloadItem["status"],
  { label: string; classes: string }
> = {
  "high-impact": {
    label: "High Savings",
    classes: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  },
  "needs-review": {
    label: "Optimization Ready",
    classes: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  },
  optimized: {
    label: "Optimized",
    classes: "bg-slate-100 text-slate-600 ring-slate-200/80",
  },
};

export function WorkloadSection({
  workloads,
  onOpenAddModal,
  onLoadSampleWorkloads,
  onClearWorkloads,
  onRemoveWorkload,
}: WorkloadSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Active LLM Workloads
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
              {workloads.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Track endpoint token consumption, routing rules, and model-level savings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {workloads.length > 0 && (
            <button
              type="button"
              onClick={onClearWorkloads}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              Reset Empty State
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            New Workload
          </button>
        </div>
      </div>

      {/* Empty State vs Populated Table */}
      {workloads.length === 0 ? (
        <div className="relative px-6 py-12 sm:py-14 bg-dot-grid">
          <div className="mx-auto max-w-lg text-center">
            {/* Visual Icon Cluster */}
            <div className="mx-auto mb-5 flex items-center justify-center">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
                <WorkloadsIcon className="h-7 w-7" />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-md ring-1 ring-slate-200/80">
                  <ZapIcon className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>

            <h3 className="text-lg font-semibold tracking-tight text-slate-900">
              No workloads configured yet
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Register your first LLM pipeline, chatbot, or agent endpoint to benchmark
              token usage, spot oversized models, and simulate routing savings.
            </p>

            {/* Capability pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200/90 shadow-2xs">
                <CpuIcon className="h-3.5 w-3.5 text-indigo-500" />
                Smart Model Routing
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200/90 shadow-2xs">
                <SparklesIcon className="h-3.5 w-3.5 text-sky-500" />
                Prompt Cache Detection
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200/90 shadow-2xs">
                <ZapIcon className="h-3.5 w-3.5 text-emerald-500" />
                Up to 65% Cost Cut
              </span>
            </div>

            {/* Primary CTA */}
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-indigo-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <PlusIcon className="h-4 w-4" />
                Add Your First Workload
              </button>

              <button
                type="button"
                onClick={onLoadSampleWorkloads}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
              >
                Preview Sample Data
                <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-3">Workload</th>
                <th className="px-4 py-3">Model Route</th>
                <th className="px-4 py-3 text-right">Volume / Mo</th>
                <th className="px-4 py-3 text-right">Monthly Spend</th>
                <th className="px-4 py-3 text-right">Est. Savings</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workloads.map((item) => {
                const badge = STATUS_BADGE[item.status];
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">
                        {item.name}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {item.description}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                          {item.currentModel}
                        </span>
                        {item.recommendedModel !== item.currentModel && (
                          <>
                            <span className="text-slate-400">→</span>
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 ring-1 ring-emerald-200/70">
                              {item.recommendedModel}
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums">
                      <div className="font-medium text-slate-800">
                        {(item.monthlyRequests / 1000).toLocaleString()}K
                      </div>
                      <div className="text-xs text-slate-400">
                        {item.avgTokensPerRequest.toLocaleString()} tok/req
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-slate-900 tabular-nums">
                      ${item.monthlySpend.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-emerald-600 tabular-nums">
                      -${item.estimatedSavings.toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge.classes}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveWorkload(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        aria-label={`Remove ${item.name}`}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
