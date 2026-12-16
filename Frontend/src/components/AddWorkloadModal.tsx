import { useState } from "react";
import type { FormEvent } from "react";
import type { WorkloadItem } from "../types/dashboard";
import { CloseIcon, PlusIcon } from "./Icons";

interface AddWorkloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWorkload: (workload: Omit<WorkloadItem, "id">) => void;
}

const MODEL_OPTIONS = [
  {
    name: "gpt-4o",
    recommended: "gpt-4o-mini",
    costPer1kTokens: 0.0042,
    savingsRatio: 0.62,
  },
  {
    name: "claude-3.7-sonnet",
    recommended: "claude-3.5-haiku (tiered)",
    costPer1kTokens: 0.0056,
    savingsRatio: 0.45,
  },
  {
    name: "gemini-2.5-pro",
    recommended: "gemini-2.5-flash",
    costPer1kTokens: 0.0031,
    savingsRatio: 0.58,
  },
  {
    name: "gpt-4o-mini",
    recommended: "gpt-4o-mini",
    costPer1kTokens: 0.0003,
    savingsRatio: 0.12,
  },
];

export function AddWorkloadModal({
  isOpen,
  onClose,
  onAddWorkload,
}: AddWorkloadModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedModel, setSelectedModel] = useState("gpt-4o");
  const [monthlyRequests, setMonthlyRequests] = useState(500000);
  const [avgTokens, setAvgTokens] = useState(1800);

  if (!isOpen) return null;

  const modelMeta =
    MODEL_OPTIONS.find((m) => m.name === selectedModel) ?? MODEL_OPTIONS[0];

  const estimatedSpend = Math.max(
    12,
    Math.round((monthlyRequests * avgTokens * modelMeta.costPer1kTokens) / 1000)
  );
  const estimatedSavings = Math.round(estimatedSpend * modelMeta.savingsRatio);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: Omit<WorkloadItem, "id"> = {
      name: name.trim(),
      description:
        description.trim() || "Production LLM API endpoint optimization target",
      currentModel: modelMeta.name,
      recommendedModel: modelMeta.recommended,
      monthlyRequests,
      avgTokensPerRequest: avgTokens,
      monthlySpend: estimatedSpend,
      estimatedSavings,
      status:
        modelMeta.savingsRatio > 0.5
          ? "high-impact"
          : modelMeta.savingsRatio > 0.2
            ? "needs-review"
            : "optimized",
    };

    onAddWorkload(newItem);
    setName("");
    setDescription("");
    onClose();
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

      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="add-workload-title"
              className="text-base font-semibold text-slate-900"
            >
              Add LLM Workload
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Benchmark an endpoint to estimate monthly spend and routing savings.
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="workload-name"
              className="block text-xs font-semibold text-slate-700"
            >
              Workload Name
            </label>
            <input
              id="workload-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Docs Search Assistant"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label
              htmlFor="workload-desc"
              className="block text-xs font-semibold text-slate-700"
            >
              Use Case Summary
            </label>
            <input
              id="workload-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., RAG synthesis over developer documentation"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="workload-model"
                className="block text-xs font-semibold text-slate-700"
              >
                Current Model
              </label>
              <select
                id="workload-model"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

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
                min={1000}
                step={10000}
                value={monthlyRequests}
                onChange={(e) =>
                  setMonthlyRequests(Math.max(1000, Number(e.target.value) || 0))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="workload-tokens"
                className="block text-xs font-semibold text-slate-700"
              >
                Avg Tokens / Req
              </label>
              <input
                id="workload-tokens"
                type="number"
                min={100}
                step={100}
                value={avgTokens}
                onChange={(e) =>
                  setAvgTokens(Math.max(100, Number(e.target.value) || 0))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          {/* Live Estimate Preview */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">
                Estimated Monthly Spend
              </span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                ${estimatedSpend.toLocaleString()} / mo
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">
                Projected TokenWise Savings ({modelMeta.recommended})
              </span>
              <span className="font-bold text-emerald-600 tabular-nums">
                -${estimatedSavings.toLocaleString()} / mo
              </span>
            </div>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <PlusIcon className="h-4 w-4" />
              Create Workload
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
