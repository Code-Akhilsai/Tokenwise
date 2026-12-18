import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError, submitLeadAndSendReport } from "../services/api";
import type { AnalysisTotals, SavedReport } from "../types/dashboard";
import {
  copyToClipboard,
  getPublicReportPath,
  getPublicReportUrl,
} from "../utils/shareReport";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  ReportsIcon,
  ZapIcon,
} from "./Icons";

interface ReportSharePanelProps {
  totals: AnalysisTotals;
  savedReport: SavedReport | null;
  isSavingReport: boolean;
  saveReportError: string | null;
  onSaveReport: () => Promise<SavedReport | null>;
}

export function ReportSharePanel({
  totals,
  savedReport,
  isSavingReport,
  saveReportError,
  onSaveReport,
}: ReportSharePanelProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyShareLink = async (shareId: string) => {
    const copied = await copyToClipboard(getPublicReportUrl(shareId));
    if (copied) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSendEmail = async (e: FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setEmailSuccess(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError("Please enter a valid work or personal email address.");
      return;
    }

    setIsSendingEmail(true);
    try {
      const report = savedReport ?? (await onSaveReport());
      if (!report?.share_id) {
        setEmailError("Could not save report before sending email.");
        return;
      }

      await submitLeadAndSendReport({
        share_id: report.share_id,
        email: trimmedEmail,
        ...(companyName.trim() ? { company_name: companyName.trim() } : {}),
        ...(role.trim() ? { role: role.trim() } : {}),
        ...(spendBand ? { monthly_spend_band: spendBand } : {}),
      });

      setEmailSuccess(`Optimization report emailed to ${trimmedEmail}.`);
      setEmail("");
    } catch (error) {
      if (error instanceof ApiError) {
        setEmailError(error.message);
      } else {
        setEmailError("Failed to send report email.");
      }
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
              <ReportsIcon className="h-4 w-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Save or Email Your Cost Optimization Report
            </h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Your results are ready above (${totals.totalSavings.toLocaleString()}
            /mo potential savings · ${totals.annualSavings.toLocaleString()}/yr).
            Save a shareable link or optionally email the report to yourself.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void onSaveReport()}
              disabled={isSavingReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
            >
              <ZapIcon className="h-3.5 w-3.5 text-indigo-600" />
              {isSavingReport
                ? "Saving Report..."
                : savedReport
                  ? "Save Updated Snapshot"
                  : "Save Shareable Report"}
            </button>

            {savedReport && (
              <>
                <button
                  type="button"
                  onClick={() => void handleCopyShareLink(savedReport.share_id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    copiedLink
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                      : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80 hover:bg-indigo-100"
                  }`}
                >
                  {copiedLink ? (
                    <>
                      <CheckIcon className="h-3.5 w-3.5" />
                      Copied Link
                    </>
                  ) : (
                    <>
                      <CopyIcon className="h-3.5 w-3.5" />
                      Copy Share Link
                    </>
                  )}
                </button>

                <a
                  href={getPublicReportPath(savedReport.share_id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                  Open Report
                </a>
              </>
            )}
          </div>

          {saveReportError && (
            <p className="mt-2.5 text-xs font-medium text-rose-600">
              {saveReportError}
            </p>
          )}
        </div>

        {/* Optional Post-Results Email Capture */}
        <form
          onSubmit={handleSendEmail}
          className="w-full max-w-md rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 space-y-3"
        >
          <div className="text-xs font-semibold text-slate-800">
            Email Report Link (Optional)
          </div>

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company (opt)"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role (opt)"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Spend band</option>
              <option value="<$1k/mo">&lt;$1k/mo</option>
              <option value="$1k-$10k/mo">$1k-$10k/mo</option>
              <option value="$10k+/mo">$10k+/mo</option>
            </select>
          </div>

          {emailError && (
            <p className="text-xs font-medium text-rose-600">{emailError}</p>
          )}

          {emailSuccess && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
              {emailSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={isSendingEmail || isSavingReport}
            className="w-full rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50 transition-colors"
          >
            {isSendingEmail ? "Sending Report..." : "Send Report to Email"}
          </button>
        </form>
      </div>
    </section>
  );
}
