import type { ReactNode } from "react";
import type { NavSection } from "../types/dashboard";
import {
  CloseIcon,
  LogoMark,
  OverviewIcon,
  PricingIcon,
  ReportsIcon,
  WorkloadsIcon,
} from "./Icons";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  workloadCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: (className: string) => ReactNode;
  badge?: string;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  workloadCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: NavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: (cls) => <OverviewIcon className={cls} />,
    },
    {
      id: "workloads",
      label: "Workloads",
      icon: (cls) => <WorkloadsIcon className={cls} />,
      badge: workloadCount > 0 ? String(workloadCount) : undefined,
    },
    {
      id: "pricing",
      label: "Model Pricing",
      icon: (cls) => <PricingIcon className={cls} />,
    },
    {
      id: "reports",
      label: "Reports",
      icon: (cls) => <ReportsIcon className={cls} />,
    },
  ];

  const handleSelect = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-8 w-8 shadow-sm shadow-indigo-500/20" />
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold tracking-tight text-slate-900 leading-none">
              TokenWise
            </span>
            <span className="mt-1 text-[11px] font-medium text-slate-400 leading-none">
              Cost Intelligence
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label="Close navigation menu"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation items */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <div className="px-2.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Platform
        </div>
        <nav className="space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-linear-to-r from-indigo-50 to-sky-50/70 text-indigo-700 shadow-xs ring-1 ring-indigo-200/70"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon(
                    `h-4 w-4 transition-colors ${
                      isActive
                        ? "text-indigo-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`,
                  )}
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                      isActive
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
