import { useMemo, useRef, useState } from "react";
import { AddWorkloadModal } from "../components/AddWorkloadModal";
import { AiWorkloadAnalyzer } from "../components/AiWorkloadAnalyzer";
import { AnalyticsPreview } from "../components/AnalyticsPreview";
import { PlusIcon, SparklesIcon } from "../components/Icons";
import { Sidebar } from "../components/Sidebar";
import { ModelPricingView, ReportsView } from "../components/SubViews";
import { SummaryCards } from "../components/SummaryCards";
import { TopNav } from "../components/TopNav";
import { WorkloadSection } from "../components/WorkloadSection";
import {
  BASE_SUMMARY_METRICS,
  SAMPLE_WORKLOADS,
} from "../data/mockDashboardData";
import type {
  NavSection,
  SummaryMetric,
  WorkloadItem,
} from "../types/dashboard";

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workloads, setWorkloads] = useState<WorkloadItem[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const nextIdRef = useRef(1);

  const summaryMetrics = useMemo<SummaryMetric[]>(() => {
    if (workloads.length === 0) {
      return BASE_SUMMARY_METRICS;
    }

    const totalSpend = workloads.reduce((sum, w) => sum + w.monthlySpend, 0);
    const totalSavings = workloads.reduce(
      (sum, w) => sum + w.estimatedSavings,
      0,
    );
    const totalRequests = workloads.reduce(
      (sum, w) => sum + w.monthlyRequests,
      0,
    );
    const uniqueModels = new Set(workloads.map((w) => w.currentModel)).size;
    const savingsPct =
      totalSpend > 0 ? Math.round((totalSavings / totalSpend) * 100) : 0;

    return [
      {
        id: "spend",
        label: "Monthly API Spend",
        value: `$${totalSpend.toLocaleString()}`,
        sublabel: `Across ${workloads.length} active workload${workloads.length === 1 ? "" : "s"}`,
        delta: "Tracked live",
        deltaTone: "neutral",
        accent: "indigo",
      },
      {
        id: "savings",
        label: "Potential Savings",
        value: `$${totalSavings.toLocaleString()}`,
        sublabel: `~${savingsPct}% cost reduction`,
        delta: "Routing + cache",
        deltaTone: "positive",
        accent: "emerald",
      },
      {
        id: "requests",
        label: "Requests per Month",
        value:
          totalRequests >= 1_000_000
            ? `${(totalRequests / 1_000_000).toFixed(2)}M`
            : `${Math.round(totalRequests / 1000)}K`,
        sublabel: "Estimated monthly volume",
        delta: "Benchmark active",
        deltaTone: "neutral",
        accent: "sky",
      },
      {
        id: "models",
        label: "Models Used",
        value: String(uniqueModels),
        sublabel: "Active endpoint routes",
        delta: "Pricing synced",
        deltaTone: "neutral",
        accent: "violet",
      },
    ];
  }, [workloads]);

  const handleAddWorkload = (newWorkload: Omit<WorkloadItem, "id">) => {
    const id = `wl-custom-${nextIdRef.current}`;
    nextIdRef.current += 1;
    setWorkloads((prev) => [{ ...newWorkload, id }, ...prev]);
  };

  const handleRemoveWorkload = (id: string) => {
    setWorkloads((prev) => prev.filter((item) => item.id !== id));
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
                      onClick={() => setIsAddModalOpen(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-sky-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                      <PlusIcon className="h-4 w-4" />
                      Add Workload
                    </button>
                  </div>
                </section>

                {/* Summary KPI Cards */}
                <SummaryCards metrics={summaryMetrics} />

                {/* Main Workload Section (Empty State + CTA) */}
                <WorkloadSection
                  workloads={workloads}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  onLoadSampleWorkloads={() => setWorkloads(SAMPLE_WORKLOADS)}
                  onClearWorkloads={() => setWorkloads([])}
                  onRemoveWorkload={handleRemoveWorkload}
                />

                {/* AI-Powered Workload Analyzer */}
                <AiWorkloadAnalyzer onAddWorkloadFromAi={handleAddWorkload} />

                {/* Charts & Analytics Preview */}
                <AnalyticsPreview />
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
                      Manage LLM pipelines, inspect model routes, or analyze new
                      workloads with AI.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors self-start sm:self-auto"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add Workload
                  </button>
                </div>

                <WorkloadSection
                  workloads={workloads}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  onLoadSampleWorkloads={() => setWorkloads(SAMPLE_WORKLOADS)}
                  onClearWorkloads={() => setWorkloads([])}
                  onRemoveWorkload={handleRemoveWorkload}
                />

                <AiWorkloadAnalyzer onAddWorkloadFromAi={handleAddWorkload} />
              </div>
            )}

            {activeSection === "pricing" && <ModelPricingView />}

            {activeSection === "reports" && <ReportsView />}
          </div>
        </main>
      </div>

      <AddWorkloadModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddWorkload={handleAddWorkload}
      />
    </div>
  );
};

export default Dashboard;
