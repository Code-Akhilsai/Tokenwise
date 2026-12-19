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
  isAnalyzing: boolean;
  analysisError: string | null;
  saveReportError?: string | null;
  savedShareId?: string | null;
  isSamplePreview: boolean;
  onOpenAddModal: () => void;
  onLoadSampleWorkloads: () => void;
  onClearWorkloads: () => void;
  onRemoveWorkload: (id: string) => void;
}

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: amount < 10 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function WorkloadSection({
  workloads,
  isAnalyzing,
  analysisError,
  saveReportError,
  savedShareId,
  isSamplePreview,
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
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Active LLM Workloads
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
              {workloads.length}
            </span>
            {isSamplePreview && workloads.length > 0 && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/80">
                Sample Preview Data
              </span>
            )}
            {!isSamplePreview && savedShareId && workloads.length > 0 && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                Saved in DB
              </span>
            )}
            {isAnalyzing && (
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
                Calculating via Cost Engine...
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Endpoint spend, caching/batch/committed savings breakdown, and
            recommended alternative models.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {workloads.length > 0 && (
            <button
              type="button"
              onClick={onClearWorkloads}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              {isSamplePreview ? "Exit Sample Preview" : "Clear All"}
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

      {(analysisError || saveReportError) && (
        <div className="border-b border-rose-100 bg-rose-50 px-6 py-3 text-xs font-medium text-rose-700">
          {analysisError || saveReportError}
        </div>
      )}

      {/* Empty State vs Populated Table */}
      {workloads.length === 0 ? (
        <div className="relative px-6 py-12 sm:py-14 bg-dot-grid">
          <div className="mx-auto max-w-lg text-center">
            <div className="mx-auto mb-5 flex items-center justify-center">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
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
              Add your LLM pipeline manually or describe it below with AI to
              compute real backend spend, prompt caching & batch savings, and
              recommended models.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200/90 shadow-2xs">
                <CpuIcon className="h-3.5 w-3.5 text-indigo-500" />
                Model Alternatives
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200/90 shadow-2xs">
                <SparklesIcon className="h-3.5 w-3.5 text-sky-500" />
                Caching & Batch Savings
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200/90 shadow-2xs">
                <ZapIcon className="h-3.5 w-3.5 text-emerald-500" />
                Committed Discounts
              </span>
            </div>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-indigo-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <PlusIcon className="h-4 w-4" />
                Add Your First Workload
              </button>

              <button
                type="button"
                onClick={onLoadSampleWorkloads}
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50"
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
                <th className="px-4 py-3">Current & Recommended</th>
                <th className="px-4 py-3 text-right">Volume / Mo</th>
                <th className="px-4 py-3 text-right">Current Spend</th>
                <th className="px-4 py-3 text-right">Optimization Savings</th>
                <th className="px-4 py-3 text-right">Optimized</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workloads.map((item) => {
                const opt = item.optimization;
                const topRec = item.recommendations?.[0];
                const altCount = item.recommendations?.length ?? 0;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors align-top"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">
                        {item.label || `${item.provider} ${item.task_type}`}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                          {item.task_type}
                        </span>
                        <span>·</span>
                        <span>{item.quality_requirement}</span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                          {item.provider} / {item.model}
                        </span>
                      </div>
                      {topRec ? (
                        <div className="mt-1.5 text-xs">
                          <span className="font-mono font-medium text-emerald-700">
                            → {topRec.provider} / {topRec.model}
                          </span>
                          <span className="ml-1.5 text-[11px] text-slate-500 tabular-nums">
                            (save {formatUsd(topRec.monthlySavings)}/mo via
                            model switch
                            {altCount > 1 ? `, +${altCount - 1} more` : ""})
                          </span>

                          {topRec.hasBenchmarkEvidence &&
                          topRec.taskEvidence?.length > 0 ? (
                            <div className="mt-2 space-y-1">
                              {topRec.taskEvidence.map((evidence, index) => (
                                <div
                                  key={`${evidence.benchmark}-${index}`}
                                  className="text-[10px] text-slate-500"
                                >
                                  <span className="font-semibold text-indigo-600">
                                    Benchmark:
                                  </span>{" "}
                                  {evidence.benchmark} — {evidence.score} (
                                  {evidence.metric})
                                  <a
                                    href={evidence.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 hover:underline"
                                  >
                                    Source
                                  </a>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-1 text-[10px] text-slate-400">
                              No verified benchmark evidence available
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="mt-1.5 text-[11px] text-slate-400">
                          Already lowest cost for tier
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-right tabular-nums">
                      <div className="font-medium text-slate-800">
                        {item.requests_per_month >= 1000
                          ? `${(item.requests_per_month / 1000).toLocaleString()}K`
                          : item.requests_per_month.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.avg_input_tokens.toLocaleString()} in /{" "}
                        {item.avg_output_tokens.toLocaleString()} out
                      </div>
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-slate-900 tabular-nums">
                      {opt ? formatUsd(opt.currentCost) : "—"}
                    </td>

                    <td className="px-4 py-4 text-right tabular-nums">
                      {opt ? (
                        <div>
                          <div className="font-semibold text-emerald-600">
                            -{formatUsd(opt.totalSavings)}
                          </div>
                          <div className="mt-1 text-[10px] text-slate-400">
                            Cache {formatUsd(opt.cachingSavings)} · Batch{" "}
                            {formatUsd(opt.batchSavings)} · Commit{" "}
                            {formatUsd(opt.committedSavings)}
                          </div>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-indigo-700 tabular-nums">
                      {opt ? formatUsd(opt.optimizedCost) : "—"}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveWorkload(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        aria-label={`Remove ${item.label || item.model}`}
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
