import { useEffect, useMemo, useRef, useState } from "react";
import { AddWorkloadModal } from "../components/AddWorkloadModal";
import { AiWorkloadAnalyzer } from "../components/AiWorkloadAnalyzer";
import { AnalyticsPreview } from "../components/AnalyticsPreview";
import { PlusIcon, SparklesIcon } from "../components/Icons";
import { ReportSharePanel } from "../components/ReportSharePanel";
import { Sidebar } from "../components/Sidebar";
import { ModelPricingView, ReportsView } from "../components/SubViews";
import { SummaryCards } from "../components/SummaryCards";
import { TopNav } from "../components/TopNav";
import { WorkloadSection } from "../components/WorkloadSection";
import { SAMPLE_WORKLOAD_INPUTS } from "../data/mockDashboardData";
import {
  analyzeWorkloads,
  ApiError,
  deleteOptimizationReport,
  fetchReportByShareId,
  fetchSupportedModels,
  saveOptimizationReport,
  updateOptimizationReport,
} from "../services/api";
import type {
  AnalysisTotals,
  BackendModelPricing,
  BackendWorkload,
  NavSection,
  SavedReport,
  SummaryMetric,
  WorkloadItem,
} from "../types/dashboard";

const ACTIVE_REPORT_KEY = "tokenwise_active_share_id";
const WORKLOAD_DRAFT_KEY = "tokenwise_workload_draft";

interface StoredWorkloadDraft {
  synced?: boolean;
  shareId?: string | null;
  workloads: Array<{ label?: string; workload: BackendWorkload }>;
}

function readUrlShareId(): string | null {
  try {
    const urlShareId = new URLSearchParams(window.location.search).get("report");
    return urlShareId?.trim() || null;
  } catch {
    return null;
  }
}

function readStoredShareId(): string | null {
  try {
    const urlShareId = readUrlShareId();
    if (urlShareId) return urlShareId;
    return window.localStorage.getItem(ACTIVE_REPORT_KEY);
  } catch {
    return null;
  }
}

function readStoredDraft(): StoredWorkloadDraft | null {
  try {
    const raw = window.localStorage.getItem(WORKLOAD_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredWorkloadDraft;
    if (parsed && Array.isArray(parsed.workloads) && parsed.workloads.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredDraft(
  entries: Array<{ label?: string; workload: BackendWorkload }>,
  synced: boolean,
  shareId: string | null,
) {
  try {
    window.localStorage.setItem(
      WORKLOAD_DRAFT_KEY,
      JSON.stringify({ synced, shareId, workloads: entries }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function clearStoredSession() {
  try {
    window.localStorage.removeItem(ACTIVE_REPORT_KEY);
    window.localStorage.removeItem(WORKLOAD_DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}

function toBackendWorkload(item: BackendWorkload): BackendWorkload {
  return {
    provider: item.provider,
    model: item.model,
    requests_per_month: item.requests_per_month,
    avg_input_tokens: item.avg_input_tokens,
    avg_output_tokens: item.avg_output_tokens,
    repeated_prefix_share: item.repeated_prefix_share,
    batch_eligible_share: item.batch_eligible_share,
    quality_requirement: item.quality_requirement,
    task_type: item.task_type,
  };
}

async function syncReportSnapshot(
  items: WorkloadItem[],
  analysisTotals: AnalysisTotals,
  existingShareId: string | null,
): Promise<SavedReport> {
  const payload = {
    workload_data: items.map(toBackendWorkload),
    current_monthly_spend: analysisTotals.currentCost,
    optimized_monthly_spend: analysisTotals.optimizedCost,
    monthly_savings: analysisTotals.totalSavings,
    annual_savings: analysisTotals.annualSavings,
  };

  let response: { message: string; report: SavedReport };

  if (existingShareId) {
    try {
      response = await updateOptimizationReport(existingShareId, payload);
    } catch {
      response = await saveOptimizationReport(payload);
    }
  } else {
    response = await saveOptimizationReport(payload);
  }

  window.localStorage.setItem(ACTIVE_REPORT_KEY, response.report.share_id);
  writeStoredDraft(
    items.map((m) => ({
      label: m.label,
      workload: toBackendWorkload(m),
    })),
    true,
    response.report.share_id,
  );

  return response.report;
}

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: amount > 0 && amount < 10 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [models, setModels] = useState<BackendModelPricing[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const [workloads, setWorkloads] = useState<WorkloadItem[]>([]);
  const [totals, setTotals] = useState<AnalysisTotals | null>(null);
  const [isSamplePreview, setIsSamplePreview] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(() =>
    Boolean(readStoredShareId() || readStoredDraft()),
  );
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [modalSubmitError, setModalSubmitError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [savedReport, setSavedReport] = useState<SavedReport | null>(null);
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [saveReportError, setSaveReportError] = useState<string | null>(null);

  const nextIdRef = useRef(1);
  const activeShareIdRef = useRef<string | null>(readStoredShareId());

  useEffect(() => {
    let active = true;

    fetchSupportedModels()
      .then((list) => {
        if (active) {
          setModels(list);
        }
      })
      .catch((error) => {
        if (active) {
          setModelsError(
            error instanceof ApiError
              ? error.message
              : "Failed to load model pricing from backend.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setModelsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const urlShareId = readUrlShareId();
      const shareId = readStoredShareId();
      const draft = readStoredDraft();

      if (!shareId && !draft) {
        return;
      }

      try {
        let entriesToAnalyze: Array<{
          label?: string;
          workload: BackendWorkload;
        }> | null = null;
        let shouldSyncDraft = false;

        if (!urlShareId && draft && draft.synced === false) {
          entriesToAnalyze = draft.workloads.map((d) => ({
            label: d.label,
            workload: toBackendWorkload(d.workload),
          }));
          shouldSyncDraft = true;
        } else if (shareId) {
          try {
            const reportRes = await fetchReportByShareId(shareId);
            if (!active) return;
            setSavedReport(reportRes.report);
            activeShareIdRef.current = reportRes.report.share_id;
            window.localStorage.setItem(
              ACTIVE_REPORT_KEY,
              reportRes.report.share_id,
            );

            entriesToAnalyze = reportRes.report.workload_data.map((w, idx) => ({
              label:
                draft &&
                draft.workloads.length === reportRes.report.workload_data.length
                  ? draft.workloads[idx]?.label
                  : undefined,
              workload: toBackendWorkload(w),
            }));
          } catch (err) {
            if (err instanceof ApiError && err.status === 404) {
              activeShareIdRef.current = null;
              window.localStorage.removeItem(ACTIVE_REPORT_KEY);
            } else if (!draft) {
              throw err;
            }
          }
        }

        if (!entriesToAnalyze && draft) {
          entriesToAnalyze = draft.workloads.map((d) => ({
            label: d.label,
            workload: toBackendWorkload(d.workload),
          }));
          shouldSyncDraft = true;
        }

        if (!entriesToAnalyze || entriesToAnalyze.length === 0) {
          return;
        }

        const analyzed = await analyzeWorkloads(
          entriesToAnalyze.map((e) => e.workload),
        );
        if (!active) return;

        const restored: WorkloadItem[] = analyzed.workloads.map((entry, idx) => ({
          ...entry.workload,
          id: `wl-${nextIdRef.current++}`,
          label: entriesToAnalyze[idx]?.label,
          optimization: entry.optimization,
          recommendations: entry.recommendations,
          isSample: false,
        }));

        setWorkloads(restored);
        setTotals(analyzed.totals);
        setIsSamplePreview(false);

        if (shouldSyncDraft) {
          try {
            const syncedReport = await syncReportSnapshot(
              restored,
              analyzed.totals,
              activeShareIdRef.current,
            );
            if (!active) return;
            activeShareIdRef.current = syncedReport.share_id;
            setSavedReport(syncedReport);
          } catch (syncError) {
            if (active) {
              setSaveReportError(
                syncError instanceof ApiError
                  ? syncError.message
                  : "Failed to persist report to database.",
              );
            }
          }
        }
      } catch (error) {
        if (active) {
          setAnalysisError(
            error instanceof ApiError
              ? error.message
              : "Could not restore saved workloads from the backend.",
          );
        }
      } finally {
        if (active) {
          setIsAnalyzing(false);
        }
      }
    };

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const summaryMetrics = useMemo<SummaryMetric[]>(() => {
    if (workloads.length === 0 || !totals) {
      return [
        {
          id: "spend",
          label: "Monthly API Spend",
          value: "$0",
          sublabel: "Add workloads to calculate",
          delta: "No workloads",
          deltaTone: "neutral",
          accent: "indigo",
        },
        {
          id: "savings",
          label: "Potential Savings",
          value: "$0",
          sublabel: "Calculated by cost engine",
          delta: "Awaiting input",
          deltaTone: "neutral",
          accent: "emerald",
        },
        {
          id: "requests",
          label: "Requests per Month",
          value: "0",
          sublabel: "Monthly request volume",
          delta: "Empty",
          deltaTone: "neutral",
          accent: "sky",
        },
        {
          id: "models",
          label: "Models Used",
          value: "0",
          sublabel: "Unique models tracked",
          delta: "0 active",
          deltaTone: "neutral",
          accent: "violet",
        },
      ];
    }

    const totalRequests = workloads.reduce(
      (sum, w) => sum + w.requests_per_month,
      0,
    );
    const uniqueModels = new Set(
      workloads.map((w) => `${w.provider}/${w.model}`),
    ).size;
    const savingsPct =
      totals.currentCost > 0
        ? Math.round((totals.totalSavings / totals.currentCost) * 100)
        : 0;

    return [
      {
        id: "spend",
        label: "Monthly API Spend",
        value: formatUsd(totals.currentCost),
        sublabel: `Across ${workloads.length} workload${workloads.length === 1 ? "" : "s"}`,
        delta: isSamplePreview ? "Sample preview" : "Backend calculated",
        deltaTone: "neutral",
        accent: "indigo",
      },
      {
        id: "savings",
        label: "Potential Savings",
        value: formatUsd(totals.totalSavings),
        sublabel: `~${savingsPct}% reduction · ${formatUsd(totals.annualSavings)}/yr`,
        delta: "Cache + batch + commit",
        deltaTone: "positive",
        accent: "emerald",
      },
      {
        id: "requests",
        label: "Requests per Month",
        value:
          totalRequests >= 1_000_000
            ? `${(totalRequests / 1_000_000).toFixed(2)}M`
            : totalRequests >= 1000
              ? `${Math.round(totalRequests / 1000).toLocaleString()}K`
              : totalRequests.toLocaleString(),
        sublabel: "Total monthly throughput",
        delta: "Live metrics",
        deltaTone: "neutral",
        accent: "sky",
      },
      {
        id: "models",
        label: "Models Used",
        value: String(uniqueModels),
        sublabel: "Supported pricing catalog",
        delta: "Recommendations active",
        deltaTone: "neutral",
        accent: "violet",
      },
    ];
  }, [workloads, totals, isSamplePreview]);

  const persistReportToDatabase = async (
    items: WorkloadItem[],
    analysisTotals: AnalysisTotals,
  ): Promise<SavedReport | null> => {
    setIsSavingReport(true);
    setSaveReportError(null);

    try {
      const existingShareId =
        activeShareIdRef.current ?? savedReport?.share_id ?? null;
      const report = await syncReportSnapshot(
        items,
        analysisTotals,
        existingShareId,
      );
      activeShareIdRef.current = report.share_id;
      setSavedReport(report);
      return report;
    } catch (error) {
      setSaveReportError(
        error instanceof ApiError
          ? error.message
          : "Failed to persist report to database.",
      );
      return null;
    } finally {
      setIsSavingReport(false);
    }
  };

  const runBackendAnalysis = async (
    entries: Array<{ id?: string; label?: string; workload: BackendWorkload; isSample?: boolean }>,
    sampleMode: boolean,
  ): Promise<boolean> => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setSaveReportError(null);

    try {
      const response = await analyzeWorkloads(
        entries.map((e) => toBackendWorkload(e.workload)),
      );

      const merged: WorkloadItem[] = response.workloads.map((analyzed, idx) => {
        const source = entries[idx];
        const id = source?.id ?? `wl-${nextIdRef.current++}`;
        return {
          ...analyzed.workload,
          id,
          label: source?.label,
          optimization: analyzed.optimization,
          recommendations: analyzed.recommendations,
          isSample: sampleMode,
        };
      });

      setWorkloads(merged);
      setTotals(response.totals);
      setIsSamplePreview(sampleMode);

      if (!sampleMode) {
        writeStoredDraft(
          merged.map((m) => ({
            label: m.label,
            workload: toBackendWorkload(m),
          })),
          false,
          activeShareIdRef.current,
        );
        await persistReportToDatabase(merged, response.totals);
      }

      return true;
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not reach backend /api/analyze endpoint.";
      setAnalysisError(message);
      setModalSubmitError(message);
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddSingleWorkload = async (
    workload: BackendWorkload,
    label?: string,
  ): Promise<boolean> => {
    setModalSubmitError(null);
    const baseList = isSamplePreview
      ? []
      : workloads.map((item) => ({
          id: item.id,
          label: item.label,
          workload: toBackendWorkload(item),
        }));

    return runBackendAnalysis(
      [{ label, workload }, ...baseList],
      false,
    );
  };

  const handleAddExtractedWorkloads = async (
    extracted: Array<{ workload: BackendWorkload; label?: string }>,
  ): Promise<boolean> => {
    const baseList = isSamplePreview
      ? []
      : workloads.map((item) => ({
          id: item.id,
          label: item.label,
          workload: toBackendWorkload(item),
        }));

    return runBackendAnalysis([...extracted, ...baseList], false);
  };

  const handleLoadSampleWorkloads = async () => {
    await runBackendAnalysis(
      SAMPLE_WORKLOAD_INPUTS.map((sample) => ({
        label: sample.label,
        workload: sample.workload,
        isSample: true,
      })),
      true,
    );
  };

  const handleClearWorkloads = async () => {
    const currentShareId = activeShareIdRef.current;

    if (!isSamplePreview && currentShareId) {
      try {
        await deleteOptimizationReport(currentShareId);
      } catch (error) {
        setSaveReportError(
          error instanceof ApiError
            ? error.message
            : "Failed to delete report from database.",
        );
        return;
      }
    }

    activeShareIdRef.current = null;
    clearStoredSession();
    setSavedReport(null);
    setWorkloads([]);
    setTotals(null);
    setIsSamplePreview(false);
    setAnalysisError(null);
    setSaveReportError(null);
  };

  const handleRemoveWorkload = async (id: string) => {
    const remaining = workloads.filter((item) => item.id !== id);
    if (remaining.length === 0) {
      handleClearWorkloads();
      return;
    }

    await runBackendAnalysis(
      remaining.map((item) => ({
        id: item.id,
        label: item.label,
        workload: toBackendWorkload(item),
      })),
      isSamplePreview,
    );
  };

  const handleSaveReport = async (): Promise<SavedReport | null> => {
    if (workloads.length === 0 || !totals) return null;
    return persistReportToDatabase(workloads, totals);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        workloadCount={workloads.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <TopNav
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl space-y-8">
            {activeSection === "overview" && (
              <>
                {/* Welcome Section */}
                <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                      <SparklesIcon className="h-3.5 w-3.5" />
                      LLM Cost Optimization Overview
                    </div>
                    <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      Welcome back !
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                      Monitor token spend, uncover over-provisioned models, and
                      cut inference costs without sacrificing quality.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setModalSubmitError(null);
                        setIsAddModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-sky-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                      <PlusIcon className="h-4 w-4" />
                      Add Workload
                    </button>
                  </div>
                </section>

                {/* Summary KPI Cards */}
                <SummaryCards metrics={summaryMetrics} />

                {/* Main Workload Section */}
                <WorkloadSection
                  workloads={workloads}
                  isAnalyzing={isAnalyzing}
                  analysisError={analysisError}
                  saveReportError={saveReportError}
                  savedShareId={savedReport?.share_id ?? null}
                  isSamplePreview={isSamplePreview}
                  onOpenAddModal={() => {
                    setModalSubmitError(null);
                    setIsAddModalOpen(true);
                  }}
                  onLoadSampleWorkloads={() => void handleLoadSampleWorkloads()}
                  onClearWorkloads={handleClearWorkloads}
                  onRemoveWorkload={(id) => void handleRemoveWorkload(id)}
                />

                {/* AI-Powered Workload Analyzer */}
                <AiWorkloadAnalyzer
                  models={models}
                  isAnalyzingWorkloads={isAnalyzing}
                  onAddExtractedWorkloads={handleAddExtractedWorkloads}
                />

                {/* Charts & Analytics Breakdown */}
                <AnalyticsPreview
                  workloads={workloads}
                  totals={totals}
                  isSamplePreview={isSamplePreview}
                />

                {/* Post-results Report Save & Optional Email Capture */}
                {workloads.length > 0 && totals && !isSamplePreview && (
                  <ReportSharePanel
                    totals={totals}
                    savedReport={savedReport}
                    isSavingReport={isSavingReport}
                    saveReportError={saveReportError}
                    onSaveReport={handleSaveReport}
                  />
                )}
              </>
            )}

            {activeSection === "workloads" && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                      Workloads
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage LLM pipelines, inspect model routes, or extract new
                      workloads with AI.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setModalSubmitError(null);
                      setIsAddModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors self-start sm:self-auto"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add Workload
                  </button>
                </div>

                <WorkloadSection
                  workloads={workloads}
                  isAnalyzing={isAnalyzing}
                  analysisError={analysisError}
                  saveReportError={saveReportError}
                  savedShareId={savedReport?.share_id ?? null}
                  isSamplePreview={isSamplePreview}
                  onOpenAddModal={() => {
                    setModalSubmitError(null);
                    setIsAddModalOpen(true);
                  }}
                  onLoadSampleWorkloads={() => void handleLoadSampleWorkloads()}
                  onClearWorkloads={handleClearWorkloads}
                  onRemoveWorkload={(id) => void handleRemoveWorkload(id)}
                />

                <AiWorkloadAnalyzer
                  models={models}
                  isAnalyzingWorkloads={isAnalyzing}
                  onAddExtractedWorkloads={handleAddExtractedWorkloads}
                />

                {workloads.length > 0 && totals && !isSamplePreview && (
                  <ReportSharePanel
                    totals={totals}
                    savedReport={savedReport}
                    isSavingReport={isSavingReport}
                    saveReportError={saveReportError}
                    onSaveReport={handleSaveReport}
                  />
                )}
              </div>
            )}

            {activeSection === "pricing" && (
              <ModelPricingView
                models={models}
                loading={modelsLoading}
                error={modelsError}
              />
            )}

            {activeSection === "reports" && (
              <ReportsView savedReport={savedReport} />
            )}
          </div>
        </main>
      </div>

      <AddWorkloadModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        models={models}
        modelsLoading={modelsLoading}
        modelsError={modelsError}
        isSubmitting={isAnalyzing}
        submitError={modalSubmitError}
        onAddWorkload={handleAddSingleWorkload}
      />
    </div>
  );
};

export default Dashboard;
