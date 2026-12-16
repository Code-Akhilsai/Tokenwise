import { useState } from "react";
import {
  MODEL_PRICING_CATALOG,
  OPTIMIZATION_REPORTS,
} from "../data/mockDashboardData";
import type { ModelPricingEntry } from "../types/dashboard";
import { CheckIcon, ReportsIcon, SearchIcon, ZapIcon } from "./Icons";

const TIER_STYLES: Record<ModelPricingEntry["costTier"], string> = {
  Economy: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  Balanced: "bg-sky-50 text-sky-700 ring-sky-200/80",
  Frontier: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
};

export function ModelPricingView() {
  const [providerFilter, setProviderFilter] = useState<string>("All");
  const [query, setQuery] = useState<string>("");

  const providers = ["All", "OpenAI", "Anthropic", "Google"];

  const filteredModels = MODEL_PRICING_CATALOG.filter((entry) => {
    const matchesProvider =
      providerFilter === "All" || entry.provider === providerFilter;
    const matchesQuery =
      !query.trim() ||
      entry.model.toLowerCase().includes(query.toLowerCase()) ||
      entry.recommendedFor.toLowerCase().includes(query.toLowerCase());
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
            Compare per-million token rates, context windows, and cost tiers across providers.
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
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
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

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Model</th>
                <th className="px-4 py-3.5">Provider</th>
                <th className="px-4 py-3.5 text-right">Input / 1M</th>
                <th className="px-4 py-3.5 text-right">Output / 1M</th>
                <th className="px-4 py-3.5 text-right">Context</th>
                <th className="px-4 py-3.5">Tier</th>
                <th className="px-6 py-3.5">Best For</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredModels.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-900">
                    {entry.model}
                  </td>
                  <td className="px-4 py-4 text-xs font-medium text-slate-600">
                    {entry.provider}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-xs text-slate-800 tabular-nums">
                    ${entry.inputPerMillion.toFixed(2)}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    ${entry.outputPerMillion.toFixed(2)}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-xs text-slate-500">
                    {entry.contextWindow}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                        TIER_STYLES[entry.costTier]
                      }`}
                    >
                      {entry.costTier}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {entry.recommendedFor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ReportsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Optimization Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Executive cost audits, cache-hit diagnostics, and weekly token drift summaries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {OPTIMIZATION_REPORTS.map((report) => (
          <div
            key={report.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                  <ReportsIcon className="h-4 w-4" />
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                    report.status === "Ready"
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
                      : "bg-slate-100 text-slate-600 ring-slate-200"
                  }`}
                >
                  {report.status}
                </span>
              </div>

              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {report.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {report.scope} · {report.generatedAt}
              </p>

              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                {report.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                  >
                    <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 tabular-nums">
                <ZapIcon className="h-3.5 w-3.5" />
                ${report.identifiedSavings.toLocaleString()}/mo savings
              </div>
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Preview Brief
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
