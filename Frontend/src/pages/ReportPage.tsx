import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { LogoMark } from "../components/Icons";
import { analyzeWorkloads, ApiError, fetchReportByShareId } from "../services/api";
import type { AnalyzeResponse, SavedReport } from "../types/dashboard";

const ReportPage = () => {
  const { shareId } = useParams<{ shareId: string }>();
  const [report, setReport] = useState<SavedReport | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(shareId));
  const [error, setError] = useState<string | null>(
    shareId ? null : "Missing share ID.",
  );

  useEffect(() => {
    if (!shareId) return;

    let active = true;

    fetchReportByShareId(shareId)
      .then(async (res) => {
        if (!active) return;
        setReport(res.report);
        if (res.report.workload_data?.length > 0) {
          const analyzed = await analyzeWorkloads(res.report.workload_data);
          if (active) {
            setAnalysis(analyzed);
          }
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError ? err.message : "Could not load report.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shareId]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-7 w-7" />
            <span className="text-sm font-semibold text-slate-900">
              TokenWise Report
            </span>
          </div>
          <Link
            to="/dashboard"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-6">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading optimization report...
          </div>
        ) : error || !report ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error || "Report not found."}
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h1 className="text-xl font-bold text-slate-900">
                Optimization Report #{report.share_id}
              </h1>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs text-slate-500">Current Spend</div>
                  <div className="mt-1 text-lg font-bold tabular-nums">
                    ${report.current_monthly_spend.toLocaleString()}/mo
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs text-slate-500">Optimized Spend</div>
                  <div className="mt-1 text-lg font-bold text-indigo-700 tabular-nums">
                    ${report.optimized_monthly_spend.toLocaleString()}/mo
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <div className="text-xs text-emerald-700">Monthly Savings</div>
                  <div className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
                    ${report.monthly_savings.toLocaleString()}/mo
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <div className="text-xs text-emerald-700">Annual Savings</div>
                  <div className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
                    ${report.annual_savings.toLocaleString()}/yr
                  </div>
                </div>
              </div>
            </div>

            {analysis && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                <div className="border-b border-slate-100 px-6 py-4 text-sm font-semibold text-slate-900">
                  Analyzed Workloads ({analysis.workloads.length})
                </div>
                <div className="divide-y divide-slate-100">
                  {analysis.workloads.map((entry, idx) => (
                    <div
                      key={`${entry.workload.provider}-${entry.workload.model}-${idx}`}
                      className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="font-mono text-xs font-semibold text-slate-900">
                          {entry.workload.provider} / {entry.workload.model}
                        </div>
                        <div className="text-xs text-slate-500">
                          {entry.workload.task_type} ·{" "}
                          {entry.workload.requests_per_month.toLocaleString()}{" "}
                          req/mo
                        </div>
                      </div>
                      <div className="text-xs tabular-nums">
                        <span className="text-slate-600">
                          ${entry.optimization.currentCost.toFixed(2)} →{" "}
                        </span>
                        <span className="font-semibold text-emerald-700">
                          ${entry.optimization.optimizedCost.toFixed(2)}/mo
                        </span>
                        {entry.recommendations[0] && (
                          <div className="mt-1 font-mono text-[11px] text-indigo-700">
                            Alt: {entry.recommendations[0].provider}{" "}
                            {entry.recommendations[0].model} (save $
                            {entry.recommendations[0].monthlySavings.toFixed(2)}
                            /mo)
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default ReportPage;
