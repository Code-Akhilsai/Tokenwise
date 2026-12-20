import type {
  AnalyzeResponse,
  BackendModelPricing,
  BackendWorkload,
  IntakeWorkloadDraft,
  LeadCapturePayload,
  SavedReport,
} from "../types/dashboard";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requestJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
  };

  if (!response.ok) {
    throw new ApiError(
      payload.error || `Request failed with status ${response.status}`,
      response.status,
    );
  }

  return payload as T;
}

export async function fetchSupportedModels(): Promise<BackendModelPricing[]> {
  const data = await requestJson<{ models: BackendModelPricing[] }>(
    "/api/models",
  );
  return data.models;
}

export async function extractWorkloadsFromDescription(
  description: string,
): Promise<{ message: string; workload_data: IntakeWorkloadDraft[] }> {
  return requestJson<{ message: string; workload_data: IntakeWorkloadDraft[] }>(
    "/api/intake",
    {
      method: "POST",
      body: JSON.stringify({ description }),
    },
  );
}

export async function analyzeWorkloads(
  workloads: BackendWorkload[],
): Promise<AnalyzeResponse> {
  return requestJson<AnalyzeResponse>("/api/analyze", {
    method: "POST",
    body: JSON.stringify({ workloads }),
  });
}

export async function saveOptimizationReport(payload: {
  workload_data: BackendWorkload[];
  current_monthly_spend: number;
  optimized_monthly_spend: number;
  monthly_savings: number;
  annual_savings: number;
}): Promise<{ message: string; report: SavedReport }> {
  return requestJson<{ message: string; report: SavedReport }>(
    "/api/reports",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateOptimizationReport(
  shareId: string,
  payload: {
    workload_data: BackendWorkload[];
    current_monthly_spend: number;
    optimized_monthly_spend: number;
    monthly_savings: number;
    annual_savings: number;
  },
): Promise<{ message: string; report: SavedReport }> {
  return requestJson<{ message: string; report: SavedReport }>(
    `/api/reports/${encodeURIComponent(shareId)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export async function fetchReportByShareId(
  shareId: string,
): Promise<{ report: SavedReport }> {
  return requestJson<{ report: SavedReport }>(
    `/api/reports/${encodeURIComponent(shareId)}`,
  );
}

export async function deleteOptimizationReport(
  shareId: string,
): Promise<{ message: string; report: SavedReport }> {
  return requestJson<{ message: string; report: SavedReport }>(
    `/api/reports/${encodeURIComponent(shareId)}`,
    { method: "DELETE" },
  );
}

export async function submitLeadAndSendReport(
  payload: LeadCapturePayload,
): Promise<{ message: string }> {
  return requestJson<{ message: string }>("/api/leads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
