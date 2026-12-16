import type { NavSection } from "../types/dashboard";
import { BellIcon, LogoMark, MenuIcon, SearchIcon } from "./Icons";

interface TopNavProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: "Overview",
  workloads: "Workloads",
  pricing: "Model Pricing",
  reports: "Reports",
};

export function TopNav({ activeSection, onOpenMobileMenu }: TopNavProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile menu + Brand + Workspace Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Open navigation menu"
        >
          <MenuIcon className="h-5 w-5" />
        </button>

        {/* Mobile TokenWise branding */}
        <div className="flex items-center gap-2 lg:hidden">
          <LogoMark className="h-7 w-7" />
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            TokenWise
          </span>
        </div>

        {/* Desktop breadcrumb & TokenWise brand pill */}
        <div className="hidden lg:flex items-center gap-2.5 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            TokenWise Cloud
          </span>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">
            {SECTION_LABELS[activeSection]}
          </span>
        </div>
      </div>

      {/* Center/Right: Search bar preview + Environment + Profile area */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Developer command search pill */}
        <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 py-1.5 text-xs text-slate-400 w-60 lg:w-72">
          <SearchIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="flex-1 truncate">Search models, workloads...</span>
          <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 ring-1 ring-slate-200">
            ⌘K
          </kbd>
        </div>

        {/* Workspace environment badge */}
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Production
        </span>

        {/* Alerts icon */}
        <button
          type="button"
          className="relative rounded-xl border border-slate-200/80 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
          aria-label="Optimization alerts"
        >
          <BellIcon className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white" />
        </button>

        {/* Profile Area (No authentication) */}
        {/*<div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white py-1 pl-1.5 pr-3 shadow-2xs">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-sky-500 text-xs font-semibold text-white">
            AR
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-800 leading-none">
              Alex Rivera
            </span>
            <span className="mt-1 text-[11px] text-slate-400 leading-none">
              Platform Eng
            </span>
          </div>
        </div>*/}
      </div>
    </header>
  );
}
