const API_BASE = '/api';

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('wl_token');
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = `API Request failed with status ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson.detail) {
        errorDetail = errJson.detail;
      }
    } catch {
      // fallback
    }
    throw new Error(errorDetail);
  }

  // Handle binary/blob response vs json
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/pdf')) {
    return (await response.blob()) as unknown as T;
  }

  return response.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiFetch<{ access_token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => apiFetch<any>('/auth/me'),

  // Dashboard
  getDashboardSummary: () => apiFetch<any>('/dashboard/summary'),
  getDashboardTrends: () => apiFetch<any[]>('/dashboard/trends'),
  getDashboardVillages: (limit: number = 10) =>
    apiFetch<any[]>(`/dashboard/villages?limit=${limit}`),
  getRejectionFactors: () => apiFetch<any>('/dashboard/rejection-factors'),

  // Applications
  getApplications: (params: Record<string, any> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        query.append(k, String(v));
      }
    });
    return apiFetch<any>(`/applications?${query.toString()}`);
  },
  getApplicationById: (id: string) => apiFetch<any>(`/applications/${id}`),

  // Explainability
  getIndividualExplanation: (id: string) => apiFetch<any>(`/explain/${id}`),
  getGlobalExplanations: () => apiFetch<any>('/explain/global'),

  // Statistics & Villages
  getAllVillages: (params: Record<string, any> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.append(k, String(v));
    });
    return apiFetch<any[]>(`/statistics/villages?${query.toString()}`);
  },
  getVillageDetail: (villageName: string) =>
    apiFetch<any>(`/statistics/village/${encodeURIComponent(villageName)}`),
  getChiSquareTest: (attribute: string = 'gender') =>
    apiFetch<any>(`/statistics/chi-square?attribute=${attribute}`),

  // Fairness
  getFairnessDashboard: () => apiFetch<any>('/fairness'),

  // Counterfactual
  runCounterfactual: (payload: any) =>
    apiFetch<any>('/counterfactual', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Predict
  predict: (features: any) =>
    apiFetch<any>('/predict', {
      method: 'POST',
      body: JSON.stringify(features),
    }),

  // RTI Generator
  generateRTI: (payload: any) =>
    apiFetch<any>('/rti/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  downloadRTIPdf: async (payload: any): Promise<Blob> => {
    return apiFetch<Blob>('/rti/pdf', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Model Metrics
  getModelMetrics: () => apiFetch<any>('/model/metrics'),

  // Officers
  getOfficerAudit: () => apiFetch<any>('/officers'),

  // Data Quality
  getDataQuality: () => apiFetch<any>('/data-quality'),

  // Audit Logs
  getAuditLogs: (limit: number = 50, action?: string) => {
    const q = action ? `?limit=${limit}&action=${encodeURIComponent(action)}` : `?limit=${limit}`;
    return apiFetch<any[]>(`/audit${q}`);
  },
};
