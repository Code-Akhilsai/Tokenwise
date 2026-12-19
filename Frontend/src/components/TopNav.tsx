import type { NavSection } from "../types/dashboard";
import { LogoMark, MenuIcon } from "./Icons";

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
        {/* Workspace environment badge */}
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Production
        </span>
      </div>
    </header>
  );
}
