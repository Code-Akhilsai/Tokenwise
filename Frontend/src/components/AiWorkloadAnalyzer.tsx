import { useState } from "react";
import {
  AI_PROMPT_PRESETS,
  generateMockAiAnalysis,
} from "../data/mockDashboardData";
import type { AiAnalysisResult, WorkloadItem } from "../types/dashboard";
import { CheckIcon, PlusIcon, SparklesIcon, ZapIcon } from "./Icons";

interface AiWorkloadAnalyzerProps {
  onAddWorkloadFromAi: (workload: Omit<WorkloadItem, "id">) => void;
}

export function AiWorkloadAnalyzer({
  onAddWorkloadFromAi,
}: AiWorkloadAnalyzerProps) {
  const [promptInput, setPromptInput] = useState<string>(
    AI_PROMPT_PRESETS[0].prompt
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AiAnalysisResult | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAnalyze = () => {
    if (!promptInput.trim() || isAnalyzing) return;
    setIsAnalyzing(true);
    setAddedFeedback(false);

    window.setTimeout(() => {
      setResult(generateMockAiAnalysis(promptInput));
      setIsAnalyzing(false);
    }, 550);
  };

  const handleApplyToWorkloads = () => {
    if (!result) return;
    const newWorkload: Omit<WorkloadItem, "id"> = {
      name: result.workloadName,
      description: result.detectedPattern,
      currentModel: result.currentModel,
      recommendedModel: result.recommendedModel,
      monthlyRequests: result.monthlyRequests,
      avgTokensPerRequest: result.avgTokensPerRequest,
      monthlySpend: result.estimatedMonthlySpend,
      estimatedSavings: result.projectedSavings,
      status: "high-impact",
    };
    onAddWorkloadFromAi(newWorkload);
    setAddedFeedback(true);
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-white via-indigo-50/30 to-sky-50/40 p-6 shadow-xs">
      {/* Subtle decorative corner glow */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-indigo-400/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm shadow-indigo-500/20">
              <SparklesIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  AI Workload Cost Analyzer
                </h2>
                <span className="rounded-full bg-indigo-100/80 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                  Instant Estimate
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Describe your LLM feature, traffic volume, or prompt structure to get
                an instant model-routing & caching recommendation.
              </p>
            </div>
          </div>
        </div>

        {/* Preset chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">
            Try an example:
          </span>
          {AI_PROMPT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setPromptInput(preset.prompt);
                setAddedFeedback(false);
              }}
              className="rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-2xs transition-colors hover:border-indigo-300 hover:text-indigo-700"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Textarea + Action */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-2xs focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/15 transition-all">
          <label htmlFor="ai-workload-input" className="sr-only">
            Describe your LLM workload
          </label>
          <textarea
            id="ai-workload-input"
            rows={3}
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="e.g., Customer support RAG bot handling 500k requests/mo on gpt-4o with 2,500 input tokens and 300 output tokens..."
            className="w-full resize-none border-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />

          <div className="mt-2.5 flex flex-col gap-2.5 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[11px] text-slate-400">
              Estimates use live provider token rates · No API keys required
            </span>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!promptInput.trim() || isAnalyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SparklesIcon
                className={`h-3.5 w-3.5 ${isAnalyzing ? "animate-spin" : ""}`}
              />
              {isAnalyzing ? "Analyzing Workload..." : "Analyze with AI"}
            </button>
          </div>
        </div>

        {/* Mock AI Analysis Result Card */}
        {result && (
          <div className="rounded-xl border border-emerald-200/90 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <ZapIcon className="h-3 w-3" />
                    Save {result.savingsPercent}% (${result.projectedSavings.toLocaleString()}/mo)
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {result.confidence}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {result.workloadName} — {result.detectedPattern}
                </h3>
                <p className="font-mono text-xs text-slate-500">
                  Recommended switch:{" "}
                  <span className="text-slate-700 line-through">
                    {result.currentModel}
                  </span>{" "}
                  →{" "}
                  <span className="font-semibold text-indigo-600">
                    {result.recommendedModel}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">
                    Est. Baseline
                  </div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums">
                    ${result.estimatedMonthlySpend.toLocaleString()}/mo
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApplyToWorkloads}
                  disabled={addedFeedback}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    addedFeedback
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <CheckIcon className="h-3.5 w-3.5" />
                      Added to Workloads
                    </>
                  ) : (
                    <>
                      <PlusIcon className="h-3.5 w-3.5" />
                      Add as Workload
                    </>
                  )}
                </button>
              </div>
            </div>

            <ul className="mt-4 grid gap-2 border-t border-slate-100 pt-3.5 sm:grid-cols-3">
              {result.recommendations.map((rec) => (
                <li
                  key={rec}
                  className="flex items-start gap-2 rounded-lg bg-slate-50/90 p-2.5 text-xs leading-relaxed text-slate-600"
                >
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
