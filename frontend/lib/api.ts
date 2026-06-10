import axios from "axios";

const API_URL=process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";


const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// ── Normalization helpers ────────────────────────────────────────────────────
type RawDoc = Record<string, unknown>;

/** Derive a string id from _id or id */
function docId(doc: RawDoc): string {
  const raw = doc.id ?? (doc._id as { toString(): string } | undefined)?.toString();
  return raw != null ? String(raw) : String(Math.random());
}

/** Normalize user docs: is_active / isActive boolean → status string, derive name */
function normUsers(raw: RawDoc[]): RawDoc[] {
  return raw.map((doc) => {
    const status: string =
      (doc.status as string | undefined) ??
      (doc.is_active !== undefined
        ? (doc.is_active ? "active" : "inactive")
        : doc.isActive !== undefined
        ? (doc.isActive ? "active" : "inactive")
        : "unknown");
    const name: string =
      (doc.name as string | undefined) ??
      ([doc.first_name, doc.last_name].filter(Boolean).join(" ") || "Unknown");
    const createdAt: string =
      (doc.createdAt as string | undefined) ??
      (doc.created_at as string | undefined) ??
      "";
    return { ...doc, id: docId(doc), status, name, createdAt };
  });
}

/** Normalize generic docs: _id → id, created_at → createdAt */
function normDocs(raw: RawDoc[]): RawDoc[] {
  return raw.map((doc) => ({
    ...doc,
    id: docId(doc),
    createdAt:
      (doc.createdAt as string | undefined) ??
      (doc.created_at as string | undefined) ??
      "",
  }));
}

/** Normalize paginated backend response → PaginatedResponse shape */
function normPaginated(
  res: {
    data?: RawDoc[];
    pagination?: { page?: number; limit?: number; total?: number; pages?: number };
  },
  normalizer: (raw: RawDoc[]) => RawDoc[] = normDocs
) {
  const data = normalizer(res.data ?? []);
  const pg = res.pagination ?? {};
  return {
    data,
    total: pg.total ?? data.length,
    page: pg.page ?? 1,
    limit: pg.limit ?? 10,
    totalPages: pg.pages ?? 1,
  };
}
// ────────────────────────────────────────────────────────────────────────────

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("erp_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("erp_token");
      // Also clear the cookie so middleware stops redirecting back to /
      document.cookie = "erp_token=; path=/; max-age=0; SameSite=Lax";
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post("/api/auth/login", { email, password }).then((r) => r.data),
  me: () => api.get("/api/auth/me").then((r) => r.data),
  logout: () => api.post("/api/auth/logout").then((r) => r.data),
  generateSsoToken: () =>
    api.post("/api/auth/generate-sso-token").then((r) => r.data.data.ssoToken as string),
};

export const dashboardApi = {
  getStats: () => api.get("/api/dashboard/stats").then((r) => r.data.data),
};

export const crmApi = {
  getStats: () => api.get("/api/crm/stats").then((r) => r.data.data),
  getUsers: (params?: Record<string, unknown>) =>
    api.get("/api/crm/users", { params }).then((r) => normPaginated(r.data, normUsers)),
  getLeads: (params?: Record<string, unknown>) =>
    api.get("/api/crm/leads", { params }).then((r) => normPaginated(r.data)),
  getCalls: (params?: Record<string, unknown>) =>
    api.get("/api/crm/calls", { params }).then((r) => normPaginated(r.data)),
  toggleUser: (id: string) =>
    api.patch(`/api/crm/users/${id}/toggle-status`).then((r) => r.data),
};

export const lmsApi = {
  getStats: () => api.get("/api/lms/stats").then((r) => r.data.data),
  getUsers: (params?: Record<string, unknown>) =>
    api.get("/api/lms/users", { params }).then((r) => normPaginated(r.data, normUsers)),
  getCourses: (params?: Record<string, unknown>) =>
    api.get("/api/lms/courses", { params }).then((r) => normPaginated(r.data)),
  getEnrollments: (params?: Record<string, unknown>) =>
    api.get("/api/lms/enrollments", { params }).then((r) => normPaginated(r.data)),
  toggleUser: (id: string) =>
    api.patch(`/api/lms/users/${id}/toggle-status`).then((r) => r.data),
};

export const mediaApi = {
  getStats: () => api.get("/api/media/stats").then((r) => r.data.data),
  getUsers: (params?: Record<string, unknown>) =>
    api.get("/api/media/users", { params }).then((r) => normPaginated(r.data, normUsers)),
  getConnectors: (params?: Record<string, unknown>) =>
    api.get("/api/media/connectors", { params }).then((r) => normPaginated(r.data)),
  getTasks: (params?: Record<string, unknown>) =>
    api.get("/api/media/tasks", { params }).then((r) => normPaginated(r.data)),
  toggleUser: (id: string) =>
    api.patch(`/api/media/users/${id}/toggle-status`).then((r) => r.data),
};

export const financeApi = {
  getStats: () => api.get("/api/finance/stats").then((r) => r.data.data),
  getUsers: (params?: Record<string, unknown>) =>
    api.get("/api/finance/users", { params }).then((r) => normPaginated(r.data, normUsers)),
  getStudents: (params?: Record<string, unknown>) =>
    api.get("/api/finance/students", { params }).then((r) => normPaginated(r.data)),
  getPayments: (params?: Record<string, unknown>) =>
    api.get("/api/finance/payments", { params }).then((r) => normPaginated(r.data)),
  getExpenses: (params?: Record<string, unknown>) =>
    api.get("/api/finance/expenses", { params }).then((r) => normPaginated(r.data)),
};

export const usersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get("/api/users", { params }).then((r) => normPaginated(r.data, normUsers)),
};

export const auditApi = {
  list: (params?: Record<string, unknown>) =>
    api.get("/api/audit", { params }).then((r) => normPaginated(r.data)),
};

export default api;
