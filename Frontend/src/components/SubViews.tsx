import { useMemo, useState } from "react";
import { fetchReportByShareId } from "../services/api";
import type { BackendModelPricing, SavedReport } from "../types/dashboard";
import {
  copyToClipboard,
  getPublicReportPath,
  getPublicReportUrl,
} from "../utils/shareReport";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  ReportsIcon,
  SearchIcon,
  ZapIcon,
} from "./Icons";

const TIER_STYLES: Record<BackendModelPricing["tier"], string> = {
  small: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  mid: "bg-sky-50 text-sky-700 ring-sky-200/80",
  flagship: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
};

interface ModelPricingViewProps {
  models: BackendModelPricing[];
  loading: boolean;
  error: string | null;
}

export function ModelPricingView({
  models,
  loading,
  error,
}: ModelPricingViewProps) {
  const [providerFilter, setProviderFilter] = useState<string>("All");
  const [query, setQuery] = useState<string>("");

  const providers = useMemo(
    () => ["All", ...Array.from(new Set(models.map((m) => m.provider)))],
    [models],
  );

  const filteredModels = models.filter((entry) => {
    const matchesProvider =
      providerFilter === "All" || entry.provider === providerFilter;
    const matchesQuery =
      !query.trim() ||
      entry.model.toLowerCase().includes(query.toLowerCase()) ||
      entry.provider.toLowerCase().includes(query.toLowerCase());
    return matchesProvider && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Model Pricing Matrix
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live backend pricing catalog (input, output, cached input, and batch
            discounts).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter models..."
              className="rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1">
            {providers.map((provider) => (
              <button
                key={provider}
                type="button"
                onClick={() => setProviderFilter(provider)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                  providerFilter === provider
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {provider}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Model</th>
                <th className="px-4 py-3.5">Provider</th>
                <th className="px-4 py-3.5 text-right">Input / 1M</th>
                <th className="px-4 py-3.5 text-right">Output / 1M</th>
                <th className="px-4 py-3.5 text-right">Cached Input / 1M</th>
                <th className="px-4 py-3.5 text-right">Batch Discount</th>
                <th className="px-4 py-3.5">Tier</th>
                <th className="px-6 py-3.5">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-xs text-slate-500"
                  >
                    Loading pricing catalog from backend...
                  </td>
                </tr>
              ) : filteredModels.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-xs text-slate-500"
                  >
                    No models match the current filter.
                  </td>
                </tr>
              ) : (
                filteredModels.map((entry) => (
                  <tr
                    key={`${entry.provider}-${entry.model}`}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-900">
                      {entry.model}
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-slate-600">
                      {entry.provider}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs text-slate-800 tabular-nums">
                      ${entry.inputPricePerMillion.toFixed(2)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      ${entry.outputPricePerMillion.toFixed(2)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {entry.cachedInputPricePerMillion !== undefined
                        ? `$${entry.cachedInputPricePerMillion.toFixed(3)}`
                        : "—"}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs text-emerald-700 tabular-nums">
                      {entry.batchDiscount !== undefined
                        ? `${Math.round(entry.batchDiscount * 100)}%`
                        : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                          TIER_STYLES[entry.tier]
                        }`}
                      >
                        {entry.tier}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      {entry.lastVerified}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface ReportsViewProps {
  savedReport: SavedReport | null;
}

export function ReportsView({ savedReport }: ReportsViewProps) {
  const [lookupId, setLookupId] = useState("");
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [loadedReport, setLoadedReport] = useState<SavedReport | null>(null);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const activeReport = loadedReport ?? savedReport;

  const handleCopyShareLink = async (shareId: string) => {
    setCopyError(null);
    const copied = await copyToClipboard(getPublicReportUrl(shareId));
    if (copied) {
      setCopiedShareId(shareId);
      window.setTimeout(() => {
        setCopiedShareId((curr) => (curr === shareId ? null : curr));
      }, 2500);
    } else {
      setCopyError("Could not copy link automatically. Please copy the URL manually.");
    }
  };

  const handleLookup = async () => {
    const id = lookupId.trim();
    if (!id) return;
    setLoading(true);
    setLookupError(null);
    setCopyError(null);
    try {
      const res = await fetchReportByShareId(id);
      setLoadedReport(res.report);
    } catch (error) {
      setLookupError(
        error instanceof Error ? error.message : "Failed to load report",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Saved Optimization Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Save a cost report from the Overview or Workloads tab, or fetch any
          shared report by its Share ID.
        </p>
      </div>

      {/* Share ID lookup */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Enter report share ID (from /report/:shareId)..."
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleLookup}
            disabled={loading || !lookupId.trim()}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load Report"}
          </button>
        </div>

        {lookupError && (
          <p className="mt-3 text-xs font-medium text-rose-600">
            {lookupError}
          </p>
        )}
      </div>

      {activeReport ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <ReportsIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Report #{activeReport.share_id}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeReport.workload_data.length} workload
                  {activeReport.workload_data.length === 1 ? "" : "s"} included
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <ZapIcon className="h-3.5 w-3.5" />$
              {activeReport.annual_savings.toLocaleString()}/yr savings
            </span>
          </div>

          {/* Public Report Share Actions */}
          <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Public Share Link
              </div>
              <div className="mt-0.5 truncate font-mono text-xs text-slate-700">
                {getPublicReportUrl(activeReport.share_id)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopyShareLink(activeReport.share_id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  copiedShareId === activeReport.share_id
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-slate-900 text-white hover:bg-indigo-600"
                }`}
              >
                {copiedShareId === activeReport.share_id ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5" />
                    Copied Link
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-3.5 w-3.5" />
                    Share / Copy Link
                  </>
                )}
              </button>

              <a
                href={getPublicReportPath(activeReport.share_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
                Open Public Report
              </a>
            </div>
          </div>

          {copyError && (
            <p className="text-xs font-medium text-rose-600">{copyError}</p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-slate-100 pt-4 text-xs">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-slate-500">Current Monthly Spend</div>
              <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                ${activeReport.current_monthly_spend.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-slate-500">Optimized Monthly Spend</div>
              <div className="mt-1 text-lg font-bold text-indigo-700 tabular-nums">
                ${activeReport.optimized_monthly_spend.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3">
              <div className="text-emerald-700">Monthly Savings</div>
              <div className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
                ${activeReport.monthly_savings.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          No saved report loaded yet. Analyze workloads first, then save your
          report to generate a shareable link.
        </div>
      )}
    </div>
  );
}
