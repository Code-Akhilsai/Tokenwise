import { useMemo, useState } from "react";
import {
  AI_PROMPT_PRESETS,
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "../data/mockDashboardData";
import { ApiError, extractWorkloadsFromDescription } from "../services/api";
import type {
  BackendModelPricing,
  BackendWorkload,
  IntakeWorkloadDraft,
  QualityRequirement,
  TaskType,
} from "../types/dashboard";
import { CheckIcon, PlusIcon, SparklesIcon, TrashIcon } from "./Icons";

interface AiWorkloadAnalyzerProps {
  models: BackendModelPricing[];
  isAnalyzingWorkloads: boolean;
  onAddExtractedWorkloads: (
    workloads: Array<{ workload: BackendWorkload; label?: string }>,
  ) => Promise<boolean>;
}

interface EditableDraft {
  draftId: string;
  label: string;
  provider: string;
  model: string;
  requests_per_month: string;
  avg_input_tokens: string;
  avg_output_tokens: string;
  repeated_prefix_share: string;
  batch_eligible_share: string;
  task_type: TaskType | "";
  quality_requirement: QualityRequirement | "";
  extractionWarning: string | null;
}

function mapDraftToEditable(
  draft: IntakeWorkloadDraft,
  index: number,
  models: BackendModelPricing[],
): EditableDraft {
  const matchedEntry = models.find(
    (entry) =>
      draft.model &&
      entry.model.toLowerCase() === draft.model.trim().toLowerCase() &&
      (!draft.provider ||
        entry.provider.toLowerCase() === draft.provider.trim().toLowerCase()),
  );

  const matchedProvider =
    matchedEntry?.provider ??
    models.find(
      (entry) =>
        draft.provider &&
        entry.provider.toLowerCase() === draft.provider.trim().toLowerCase(),
    )?.provider ??
    "";

  let warning: string | null = null;
  if (draft.model && !matchedEntry) {
    warning = `Extracted model "${draft.model}" is not in the supported pricing catalog. Please select an exact supported model.`;
  } else if (!draft.model || !draft.provider) {
    warning =
      "Provider or model could not be inferred automatically. Please select them below.";
  }

  return {
    draftId: `draft-${index}-${Math.random().toString(36).slice(2, 7)}`,
    label: `AI Extracted Workload #${index + 1}`,
    provider: matchedProvider,
    model: matchedEntry?.model ?? "",
    requests_per_month:
      draft.requests_per_month !== null ? String(draft.requests_per_month) : "",
    avg_input_tokens:
      draft.avg_input_tokens !== null ? String(draft.avg_input_tokens) : "",
    avg_output_tokens:
      draft.avg_output_tokens !== null ? String(draft.avg_output_tokens) : "",
    repeated_prefix_share:
      draft.repeated_prefix_share !== null
        ? String(draft.repeated_prefix_share)
        : "0",
    batch_eligible_share:
      draft.batch_eligible_share !== null
        ? String(draft.batch_eligible_share)
        : "0",
    task_type: draft.task_type ?? "",
    quality_requirement: draft.quality_requirement ?? "",
    extractionWarning: warning,
  };
}

export function AiWorkloadAnalyzer({
  models,
  isAnalyzingWorkloads,
  onAddExtractedWorkloads,
}: AiWorkloadAnalyzerProps) {
  const [promptInput, setPromptInput] = useState<string>("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<EditableDraft[]>([]);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const providers = useMemo(
    () => Array.from(new Set(models.map((m) => m.provider))),
    [models],
  );

  const handleExtract = async () => {
    const trimmed = promptInput.trim();
    setExtractError(null);
    setDraftError(null);
    setSuccessMessage(null);

    if (trimmed.length < 10) {
      setExtractError(
        "Please enter a workload description of at least 10 characters.",
      );
      return;
    }

    if (promptInput.length > 5000) {
      setExtractError("Description is too long. Maximum 5000 characters.");
      return;
    }

    setIsExtracting(true);
    try {
      const response = await extractWorkloadsFromDescription(promptInput);
      const editable = response.workload_data.map((draft, index) =>
        mapDraftToEditable(draft, index, models),
      );
      setDrafts(editable);
    } catch (error) {
      if (error instanceof ApiError) {
        setExtractError(error.message);
      } else {
        setExtractError(
          "Could not reach the backend /api/intake service. Check that the backend server is running.",
        );
      }
    } finally {
      setIsExtracting(false);
    }
  };

  const updateDraft = (
    draftId: string,
    updater: (prev: EditableDraft) => EditableDraft,
  ) => {
    setDrafts((prev) =>
      prev.map((item) => (item.draftId === draftId ? updater(item) : item)),
    );
  };

  const removeDraft = (draftId: string) => {
    setDrafts((prev) => prev.filter((item) => item.draftId !== draftId));
  };

  const handleApplyDrafts = async () => {
    setDraftError(null);
    setSuccessMessage(null);

    if (drafts.length === 0) return;

    const validated: Array<{ workload: BackendWorkload; label?: string }> = [];

    for (let i = 0; i < drafts.length; i += 1) {
      const d = drafts[i];
      if (!d) continue;

      if (!d.provider || !d.model) {
        setDraftError(
          `Workload #${i + 1}: Please select a supported provider and model.`,
        );
        return;
      }

      const modelExists = models.some(
        (m) => m.provider === d.provider && m.model === d.model,
      );
      if (!modelExists) {
        setDraftError(
          `Workload #${i + 1}: Model "${d.model}" does not belong to ${d.provider}.`,
        );
        return;
      }

      if (!d.task_type || !d.quality_requirement) {
        setDraftError(
          `Workload #${i + 1}: Task type and quality requirement are required.`,
        );
        return;
      }

      const reqs = Number(d.requests_per_month);
      const inTok = Number(d.avg_input_tokens);
      const outTok = Number(d.avg_output_tokens);
      const prefix = Number(d.repeated_prefix_share);
      const batch = Number(d.batch_eligible_share);

      if (
        d.requests_per_month.trim() === "" ||
        d.avg_input_tokens.trim() === "" ||
        d.avg_output_tokens.trim() === "" ||
        !Number.isFinite(reqs) ||
        reqs < 0 ||
        !Number.isFinite(inTok) ||
        inTok < 0 ||
        !Number.isFinite(outTok) ||
        outTok < 0
      ) {
        setDraftError(
          `Workload #${i + 1}: Requests and token counts must be valid non-negative numbers.`,
        );
        return;
      }

      if (
        !Number.isFinite(prefix) ||
        prefix < 0 ||
        prefix > 100 ||
        !Number.isFinite(batch) ||
        batch < 0 ||
        batch > 100
      ) {
        setDraftError(
          `Workload #${i + 1}: Repeated prefix and batch percentages must be between 0 and 100.`,
        );
        return;
      }

      validated.push({
        label: d.label.trim() || undefined,
        workload: {
          provider: d.provider,
          model: d.model,
          requests_per_month: reqs,
          avg_input_tokens: inTok,
          avg_output_tokens: outTok,
          repeated_prefix_share: prefix,
          batch_eligible_share: batch,
          task_type: d.task_type,
          quality_requirement: d.quality_requirement,
        },
      });
    }

    const ok = await onAddExtractedWorkloads(validated);
    if (ok) {
      setDrafts([]);
      setSuccessMessage(
        `Added ${validated.length} workload${validated.length === 1 ? "" : "s"} and calculated backend optimization results.`,
      );
    }
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-white via-indigo-50/30 to-sky-50/40 p-6 shadow-xs">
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
                  Gemini Intake
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Describe your LLM workload in plain English. TokenWise extracts
                structured fields for you to review and edit before running the
                cost engine.
              </p>
            </div>
          </div>
        </div>

        {/* Preset chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">
            Sample prompt:
          </span>
          {AI_PROMPT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setPromptInput(preset.prompt);
                setExtractError(null);
                setSuccessMessage(null);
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
            placeholder="Describe your provider, model, monthly request volume, input/output tokens, task type, repeated prompt prefix %, and batch eligibility..."
            className="w-full resize-none border-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />

          <div className="mt-2.5 flex flex-col gap-2.5 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[11px] text-slate-400">
              POST /api/intake · Min 10 chars, max 5000 chars
            </span>
            <button
              type="button"
              onClick={handleExtract}
              disabled={!promptInput.trim() || isExtracting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SparklesIcon
                className={`h-3.5 w-3.5 ${isExtracting ? "animate-spin" : ""}`}
              />
              {isExtracting ? "Extracting with AI..." : "Analyze with AI"}
            </button>
          </div>
        </div>

        {extractError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {extractError}
          </div>
        )}

        {successMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
            <CheckIcon className="h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Editable Extracted Workloads Review */}
        {drafts.length > 0 && (
          <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Review & Edit Extracted Workloads ({drafts.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Verify any missing or inferred fields before running backend
                  cost optimization.
                </p>
              </div>
              <button
                type="button"
                onClick={handleApplyDrafts}
                disabled={isAnalyzingWorkloads}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                {isAnalyzingWorkloads
                  ? "Calculating & Saving..."
                  : `Calculate & Add (${drafts.length})`}
              </button>
            </div>

            {draftError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {draftError}
              </div>
            )}

            <div className="space-y-4">
              {drafts.map((draft, index) => {
                const providerModels = models.filter(
                  (m) => m.provider === draft.provider,
                );

                return (
                  <div
                    key={draft.draftId}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={draft.label}
                        onChange={(e) =>
                          updateDraft(draft.draftId, (prev) => ({
                            ...prev,
                            label: e.target.value,
                          }))
                        }
                        aria-label={`Workload ${index + 1} label`}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeDraft(draft.draftId)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Discard extracted workload ${index + 1}`}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    {draft.extractionWarning && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                        {draft.extractionWarning}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Provider
                        </label>
                        <select
                          value={draft.provider}
                          onChange={(e) => {
                            const nextProvider = e.target.value;
                            const firstModel =
                              models.find((m) => m.provider === nextProvider)
                                ?.model ?? "";
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              provider: nextProvider,
                              model: firstModel,
                              extractionWarning: null,
                            }));
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                        >
                          <option value="">Select provider...</option>
                          {providers.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Model
                        </label>
                        <select
                          value={draft.model}
                          disabled={!draft.provider}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              model: e.target.value,
                              extractionWarning: null,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
                        >
                          <option value="">Select model...</option>
                          {providerModels.map((m) => (
                            <option key={m.model} value={m.model}>
                              {m.model} ({m.tier})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Task Type
                        </label>
                        <select
                          value={draft.task_type}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              task_type: e.target.value as TaskType,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                        >
                          <option value="">Select task type...</option>
                          {TASK_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Quality Requirement
                        </label>
                        <select
                          value={draft.quality_requirement}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              quality_requirement: e.target
                                .value as QualityRequirement,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                        >
                          <option value="">Select quality...</option>
                          {QUALITY_REQUIREMENT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Requests / Month
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={draft.requests_per_month}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              requests_per_month: e.target.value,
                            }))
                          }
                          placeholder="e.g. 500000"
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Avg Input Tokens
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={draft.avg_input_tokens}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              avg_input_tokens: e.target.value,
                            }))
                          }
                          placeholder="e.g. 1500"
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Avg Output Tokens
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={draft.avg_output_tokens}
                          onChange={(e) =>
                            updateDraft(draft.draftId, (prev) => ({
                              ...prev,
                              avg_output_tokens: e.target.value,
                            }))
                          }
                          placeholder="e.g. 300"
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Prefix %
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={draft.repeated_prefix_share}
                            onChange={(e) =>
                              updateDraft(draft.draftId, (prev) => ({
                                ...prev,
                                repeated_prefix_share: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Batch %
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={draft.batch_eligible_share}
                            onChange={(e) =>
                              updateDraft(draft.draftId, (prev) => ({
                                ...prev,
                                batch_eligible_share: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
