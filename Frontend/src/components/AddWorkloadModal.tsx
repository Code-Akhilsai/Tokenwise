import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "../data/mockDashboardData";
import type {
  BackendModelPricing,
  BackendWorkload,
  QualityRequirement,
  TaskType,
} from "../types/dashboard";
import { CloseIcon, PlusIcon } from "./Icons";

interface AddWorkloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: BackendModelPricing[];
  modelsLoading: boolean;
  modelsError: string | null;
  isSubmitting: boolean;
  submitError: string | null;
  onAddWorkload: (workload: BackendWorkload, label?: string) => Promise<boolean>;
}

export function AddWorkloadModal({
  isOpen,
  onClose,
  models,
  modelsLoading,
  modelsError,
  isSubmitting,
  submitError,
  onAddWorkload,
}: AddWorkloadModalProps) {
  const providers = useMemo(
    () => Array.from(new Set(models.map((m) => m.provider))),
    [models],
  );

  const [label, setLabel] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [taskType, setTaskType] = useState<TaskType>("chat");
  const [qualityReq, setQualityReq] = useState<QualityRequirement>(
    "good enough is fine",
  );
  const [monthlyRequests, setMonthlyRequests] = useState("500000");
  const [avgInputTokens, setAvgInputTokens] = useState("1500");
  const [avgOutputTokens, setAvgOutputTokens] = useState("300");
  const [repeatedPrefixShare, setRepeatedPrefixShare] = useState("30");
  const [batchEligibleShare, setBatchEligibleShare] = useState("20");
  const [validationError, setValidationError] = useState<string | null>(null);

  const effectiveProvider =
    selectedProvider && providers.includes(selectedProvider)
      ? selectedProvider
      : (providers[0] ?? "");

  const providerModels = useMemo(
    () => models.filter((m) => m.provider === effectiveProvider),
    [models, effectiveProvider],
  );

  const effectiveModel =
    selectedModel && providerModels.some((m) => m.model === selectedModel)
      ? selectedModel
      : (providerModels[0]?.model ?? "");

  if (!isOpen) return null;

  const handleProviderChange = (nextProvider: string) => {
    setSelectedProvider(nextProvider);
    const firstModel =
      models.find((m) => m.provider === nextProvider)?.model ?? "";
    setSelectedModel(firstModel);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!effectiveProvider || !effectiveModel) {
      setValidationError(
        "Select a supported provider and model before submitting.",
      );
      return;
    }

    const reqNum = Number(monthlyRequests);
    const inNum = Number(avgInputTokens);
    const outNum = Number(avgOutputTokens);
    const prefixNum = Number(repeatedPrefixShare);
    const batchNum = Number(batchEligibleShare);

    if (
      !Number.isFinite(reqNum) ||
      reqNum < 0 ||
      !Number.isFinite(inNum) ||
      inNum < 0 ||
      !Number.isFinite(outNum) ||
      outNum < 0
    ) {
      setValidationError(
        "Requests and token counts must be valid non-negative numbers.",
      );
      return;
    }

    if (
      !Number.isFinite(prefixNum) ||
      prefixNum < 0 ||
      prefixNum > 100 ||
      !Number.isFinite(batchNum) ||
      batchNum < 0 ||
      batchNum > 100
    ) {
      setValidationError("Percentages must be between 0 and 100.");
      return;
    }

    const payload: BackendWorkload = {
      provider: effectiveProvider,
      model: effectiveModel,
      requests_per_month: reqNum,
      avg_input_tokens: inNum,
      avg_output_tokens: outNum,
      repeated_prefix_share: prefixNum,
      batch_eligible_share: batchNum,
      quality_requirement: qualityReq,
      task_type: taskType,
    };

    const ok = await onAddWorkload(payload, label.trim() || undefined);
    if (ok) {
      setLabel("");
      setValidationError(null);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-workload-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="add-workload-title"
              className="text-base font-semibold text-slate-900"
            >
              Add LLM Workload
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Submit workload parameters to calculate backend cost & model
              recommendations.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {(modelsError || validationError || submitError) && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {validationError || submitError || modelsError}
            </div>
          )}

          <div>
            <label
              htmlFor="workload-name"
              className="block text-xs font-semibold text-slate-700"
            >
              Workload Name (optional)
            </label>
            <input
              id="workload-name"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Docs Search Assistant"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="workload-provider"
                className="block text-xs font-semibold text-slate-700"
              >
                Provider
              </label>
              <select
                id="workload-provider"
                disabled={modelsLoading || providers.length === 0}
                value={effectiveProvider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 disabled:bg-slate-50"
              >
                {providers.length === 0 ? (
                  <option value="">
                    {modelsLoading ? "Loading providers..." : "Unavailable"}
                  </option>
                ) : (
                  providers.map((provider) => (
                    <option key={provider} value={provider}>
                      {provider}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="workload-model"
                className="block text-xs font-semibold text-slate-700"
              >
                Current Model
              </label>
              <select
                id="workload-model"
                disabled={modelsLoading || providerModels.length === 0}
                value={effectiveModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 disabled:bg-slate-50"
              >
                {providerModels.map((m) => (
                  <option key={`${m.provider}-${m.model}`} value={m.model}>
                    {m.model} ({m.tier})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="workload-task"
                className="block text-xs font-semibold text-slate-700"
              >
                Task Type
              </label>
              <select
                id="workload-task"
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as TaskType)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              >
                {TASK_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="workload-quality"
                className="block text-xs font-semibold text-slate-700"
              >
                Quality Requirement
              </label>
              <select
                id="workload-quality"
                value={qualityReq}
                onChange={(e) =>
                  setQualityReq(e.target.value as QualityRequirement)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              >
                {QUALITY_REQUIREMENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="workload-requests"
                className="block text-xs font-semibold text-slate-700"
              >
                Requests / Mo
              </label>
              <input
                id="workload-requests"
                type="number"
                min={0}
                required
                value={monthlyRequests}
                onChange={(e) => setMonthlyRequests(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="workload-input-tokens"
                className="block text-xs font-semibold text-slate-700"
              >
                Avg Input Tokens
              </label>
              <input
                id="workload-input-tokens"
                type="number"
                min={0}
                required
                value={avgInputTokens}
                onChange={(e) => setAvgInputTokens(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="workload-output-tokens"
                className="block text-xs font-semibold text-slate-700"
              >
                Avg Output Tokens
              </label>
              <input
                id="workload-output-tokens"
                type="number"
                min={0}
                required
                value={avgOutputTokens}
                onChange={(e) => setAvgOutputTokens(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="workload-prefix-share"
                className="block text-xs font-semibold text-slate-700"
              >
                Repeated Prefix Share (%)
              </label>
              <input
                id="workload-prefix-share"
                type="number"
                min={0}
                max={100}
                required
                value={repeatedPrefixShare}
                onChange={(e) => setRepeatedPrefixShare(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="workload-batch-share"
                className="block text-xs font-semibold text-slate-700"
              >
                Batch Eligible Share (%)
              </label>
              <input
                id="workload-batch-share"
                type="number"
                min={0}
                max={100}
                required
                value={batchEligibleShare}
                onChange={(e) => setBatchEligibleShare(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs text-slate-600">
            Exact monthly spend, prompt caching, batch savings, committed
            capacity discounts, and model alternatives are computed server-side
            via the TokenWise cost engine.
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || modelsLoading || !effectiveModel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PlusIcon className="h-4 w-4" />
              {isSubmitting ? "Analyzing..." : "Analyze & Add Workload"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
