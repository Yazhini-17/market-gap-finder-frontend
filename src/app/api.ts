// ─── API client for the MarketGap FastAPI backend ───────────────────────────
// Drop this in as: src/app/api.ts
//
// Base URL comes from VITE_API_BASE_URL (see .env.example). Falls back to
// localhost:8000 for local dev if it isn't set.

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:8000";

const TOKEN_KEY = "marketgap_token";
const ADMIN_KEY = "marketgap_is_admin";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

// Persisted alongside the token so a page refresh remembers whether the
// signed-in account is an admin, without needing to re-decode the JWT.
export function isAdmin(): boolean {
  return localStorage.getItem(ADMIN_KEY) === "1";
}
function setAdminFlag(isAdminAccount: boolean) {
  localStorage.setItem(ADMIN_KEY, isAdminAccount ? "1" : "0");
}

// ─── Response shapes (camelCase — matches the backend's Pydantic models) ────

export type ApiOpportunity = {
  rank: number;
  pincode: string;
  area: string;
  district: string;
  category: string;
  population: number;
  competitors: number;
  demandScore: number;
  competitionScore: number;
  gapScore: number;
};

export type ApiHeatPoint = {
  pincode: string;
  area: string;
  district: string;
  gapScore: number;
};

export type ApiCategoryGap = {
  category: string;
  avgGap: number;
  opportunities: number;
};

export type ApiKpis = {
  pincodesAnalyzed: number;
  highOpportunityZones: number;
  avgMarketGapScore: number;
  businessCategories: number;
};

export type ApiMeta = {
  districts: string[];
  categories: string[];
};

export type ApiUser = { email: string; name?: string | null; isAdmin?: boolean };

export type ApiAuthResponse = {
  token: string;
  tokenType: string;
  user: ApiUser;
};

export type ApiForgotPasswordResponse = {
  message: string;
  // Demo-only: a real backend would email this instead of returning it.
  resetToken?: string | null;
};

export type ApiMessageResponse = {
  message: string;
};

export type ApiInsightsResponse = {
  summary: string;
  recommendations: string[];
  consideredOpportunities: number;
};

export type ApiAnalyzeResponse = {
  demandScore: number;
  competitionScore: number;
  gapScore: number;
  grade: string;
  reasoning: string;
  recommendation: string;
};

export type ApiLiveImportResponse = {
  pincode: string;
  area: string;
  district: string;
  category: string;
  population: number;
  competitors: number;
  demandScore: number;
  competitionScore: number;
  gapScore: number;
  source: string;
};

// ─── Low-level request helper ───────────────────────────────────────────────

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch (err) {
    // Network-level failure (backend down, CORS, DNS, offline, etc.)
    throw new ApiError(
      `Could not reach the API at ${API_BASE_URL}. Is the backend running?`,
      0
    );
  }

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body?.detail ?? detail;
    } catch {
      /* response wasn't JSON — keep statusText */
    }
    throw new ApiError(detail || `Request failed with status ${res.status}`, res.status);
  }

  // 204 / empty body safety
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

function qs(params: Record<string, string | number | undefined>): string {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") usp.set(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<ApiAuthResponse> {
  const res = await request<ApiAuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(res.token);
  setAdminFlag(!!res.user.isAdmin);
  return res;
}

export async function signup(
  email: string,
  password: string,
  name?: string
): Promise<ApiAuthResponse> {
  const res = await request<ApiAuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
  setToken(res.token);
  setAdminFlag(!!res.user.isAdmin);
  return res;
}

export function forgotPassword(email: string): Promise<ApiForgotPasswordResponse> {
  return request<ApiForgotPasswordResponse>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token: string, password: string): Promise<ApiMessageResponse> {
  return request<ApiMessageResponse>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

// ─── Data endpoints ──────────────────────────────────────────────────────────

export function getMeta(): Promise<ApiMeta> {
  return request<ApiMeta>("/api/meta");
}

export function getOpportunities(params: {
  district?: string;
  category?: string;
  search?: string;
  sortBy?: "gapScore" | "demandScore" | "population" | "rank";
  sortDir?: "asc" | "desc";
  limit?: number;
} = {}): Promise<ApiOpportunity[]> {
  return request<ApiOpportunity[]>(
    `/api/opportunities${qs({
      district: params.district,
      category: params.category,
      search: params.search,
      sortBy: params.sortBy,
      sortDir: params.sortDir,
      limit: params.limit,
    })}`
  );
}

export function getKpis(params: {
  district?: string;
  category?: string;
  search?: string;
} = {}): Promise<ApiKpis> {
  return request<ApiKpis>(
    `/api/kpis${qs({
      district: params.district,
      category: params.category,
      search: params.search,
    })}`
  );
}

export function getHeatmap(district?: string): Promise<ApiHeatPoint[]> {
  return request<ApiHeatPoint[]>(`/api/heatmap${qs({ district })}`);
}

export function getCategoryGap(): Promise<ApiCategoryGap[]> {
  return request<ApiCategoryGap[]>("/api/analytics/category-gap");
}

// Export triggers a real file download (can't just link to the URL directly
// since the endpoint requires an Authorization header).
export async function downloadExport(params: {
  district?: string;
  category?: string;
  search?: string;
  format?: "csv" | "json";
} = {}): Promise<void> {
  const token = getToken();
  const url = `${API_BASE_URL}/api/export${qs({
    district: params.district,
    category: params.category,
    search: params.search,
    format: params.format ?? "csv",
  })}`;

  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new ApiError("Export failed", res.status);

  const blob = await res.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download =
    (params.format ?? "csv") === "json"
      ? "market-gap-opportunities.json"
      : "market-gap-opportunities.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(objectUrl);
}

// Client-side CSV download for data that's already in memory (e.g. a single
// freshly-imported record) — no need to round-trip to the export endpoint.
export function downloadCsv(filename: string, rows: Record<string, string | number>[]): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    headers.join(","),
    ...rows.map(row => headers.map(h => escape(row[h])).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const objectUrl = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(objectUrl);
}

// ─── AI-powered endpoints (optional — require ANTHROPIC_API_KEY server-side) ─

export function getInsights(payload: {
  district?: string;
  category?: string;
  search?: string;
  focus?: string;
}): Promise<ApiInsightsResponse> {
  return request<ApiInsightsResponse>("/api/insights", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function analyzeNewArea(payload: {
  area: string;
  district: string;
  category: string;
  pincode?: string;
  population: number;
  competitors: number;
  notes?: string;
}): Promise<ApiAnalyzeResponse> {
  return request<ApiAnalyzeResponse>("/api/analyze", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ─── Live data import (real Census/India-Post/OpenStreetMap-backed) ─────────
// Pulls a real Tamil Nadu pincode not already in the dataset, validates it,
// counts real nearby competitors via OpenStreetMap, and persists the
// resulting opportunity row to MySQL on the backend.

export function importLiveData(payload: {
  pincode: string;
  category: string;
  radiusM?: number;
  estimatedPopulation?: number;
}): Promise<ApiLiveImportResponse> {
  return request<ApiLiveImportResponse>("/api/live/import", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export { ApiError };

// ─── Admin panel (requires an isAdmin account) ──────────────────────────────

export type ApiAdminUser = {
  id: number;
  email: string;
  name?: string | null;
  isAdmin: boolean;
  createdAt: string;
};

export type ApiAdminStats = {
  totalUsers: number;
  totalAdmins: number;
  totalPincodes: number;
  totalOpportunities: number;
  totalDistricts: number;
  totalCategories: number;
};

export function getAdminStats(): Promise<ApiAdminStats> {
  return request<ApiAdminStats>("/api/admin/stats");
}

export function getAdminUsers(): Promise<ApiAdminUser[]> {
  return request<ApiAdminUser[]>("/api/admin/users");
}

export function setUserAdmin(userId: number, makeAdmin: boolean): Promise<ApiAdminUser> {
  return request<ApiAdminUser>(`/api/admin/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify({ isAdmin: makeAdmin }),
  });
}

export function deleteAdminUser(userId: number): Promise<ApiMessageResponse> {
  return request<ApiMessageResponse>(`/api/admin/users/${userId}`, { method: "DELETE" });
}
