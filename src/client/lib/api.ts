import { getIdToken } from "./firebase";

const BASE_URL = "/api";

async function getHeaders(): Promise<HeadersInit> {
  const token = await getIdToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const headers = await getHeaders();
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json() as { success: boolean; data?: T; error?: { code: string; message: string } };

  if (!data.success) {
    throw new ApiError(
      data.error?.code || "UNKNOWN_ERROR",
      data.error?.message || "An unexpected error occurred"
    );
  }

  return data.data as T;
}

export class ApiError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

// Typed API methods
export const workspaceApi = {
  get: () => api.get<any>("/workspace"),
  create: (data: any) => api.post<any>("/workspace", data),
  update: (data: any) => api.put<any>("/workspace", data),
  getMembers: () => api.get<any[]>("/workspace/members"),
};

export const clientsApi = {
  list: (search?: string) => api.get<any[]>(`/clients${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  get: (id: string) => api.get<any>(`/clients/${id}`),
  create: (data: any) => api.post<any>("/clients", data),
  update: (id: string, data: any) => api.put<any>(`/clients/${id}`, data),
  delete: (id: string) => api.delete<any>(`/clients/${id}`),
};

export const projectsApi = {
  list: (params?: { search?: string; status?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return api.get<any[]>(`/projects${q ? `?${q}` : ""}`);
  },
  get: (id: string) => api.get<any>(`/projects/${id}`),
  create: (data: any) => api.post<any>("/projects", data),
  update: (id: string, data: any) => api.put<any>(`/projects/${id}`, data),
  delete: (id: string) => api.delete<any>(`/projects/${id}`),
};

export const quotationsApi = {
  list: (params?: { search?: string; status?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return api.get<any[]>(`/quotations${q ? `?${q}` : ""}`);
  },
  get: (id: string) => api.get<any>(`/quotations/${encodeURIComponent(id)}`),
  create: (data: any) => api.post<any>("/quotations", data),
  update: (id: string, data: any) => api.put<any>(`/quotations/${encodeURIComponent(id)}`, data),
  delete: (id: string) => api.delete<any>(`/quotations/${encodeURIComponent(id)}`),
};

export const invoicesApi = {
  list: (params?: { search?: string; status?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return api.get<any[]>(`/invoices${q ? `?${q}` : ""}`);
  },
  get: (id: string) => api.get<any>(`/invoices/${encodeURIComponent(id)}`),
  create: (data: any) => api.post<any>("/invoices", data),
  update: (id: string, data: any) => api.put<any>(`/invoices/${encodeURIComponent(id)}`, data),
  delete: (id: string) => api.delete<any>(`/invoices/${encodeURIComponent(id)}`),
};

export const paymentsApi = {
  list: () => api.get<any[]>("/payments"),
  create: (data: any) => api.post<any>("/payments", data),
  getReceipt: (id: string) => api.get<any>(`/payments/${id}/receipt`),
};

export const analyticsApi = {
  get: () => api.get<any>("/analytics"),
};

export const notificationsApi = {
  list: () => api.get<any[]>("/notifications"),
  markAllRead: () => api.patch("/notifications/read-all"),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
};

export const activityApi = {
  list: () => api.get<any[]>("/activity"),
};

export const aiApi = {
  analyze: (requirement: string) => api.post<any>("/ai/analyze", { requirement }),
  chat: (message: string, context?: string) => api.post<any>("/ai/chat", { message, context }),
};
