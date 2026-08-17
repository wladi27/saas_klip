import api from "@/services/apiClient";

export interface FinanceListResponse {
  success: boolean;
  data?: any[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  message?: string;
}

export interface ReconciliationResponse {
  success: boolean;
  data?: {
    receivablesTotal: number;
    payablesTotal: number;
    netWorkingCapital: number;
    agingReceivables: Record<string, number>;
    agingPayables: Record<string, number>;
    overdueReceivablesRatio: number;
    overduePayablesRatio: number;
    expectedCashInflow: number;
    scheduledCashOutflow: number;
    projectedNetCash: number;
    currency?: string;
  };
  message?: string;
}

export async function fetchReceivables(params?: { page?: number; limit?: number; q?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.q) query.set("q", params.q);

  const url = `/api/receivables${query.toString() ? `?${query.toString()}` : ""}`;
  const response = await api.get<FinanceListResponse>(url);
  return response.data;
}

export async function createReceivable(payload: Record<string, unknown>) {
  const response = await api.post<FinanceListResponse>("/api/receivables", payload);
  return response.data;
}

export async function updateReceivable(id: string, payload: Record<string, unknown>) {
  const response = await api.put<FinanceListResponse>(`/api/receivables/${id}`, payload);
  return response.data;
}

export async function deleteReceivable(id: string) {
  const response = await api.delete<FinanceListResponse>(`/api/receivables/${id}`);
  return response.data;
}

export async function fetchPayables(params?: { page?: number; limit?: number; q?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.q) query.set("q", params.q);

  const url = `/api/payables${query.toString() ? `?${query.toString()}` : ""}`;
  const response = await api.get<FinanceListResponse>(url);
  return response.data;
}

export async function createPayable(payload: Record<string, unknown>) {
  const response = await api.post<FinanceListResponse>("/api/payables", payload);
  return response.data;
}

export async function updatePayable(id: string, payload: Record<string, unknown>) {
  const response = await api.put<FinanceListResponse>(`/api/payables/${id}`, payload);
  return response.data;
}

export async function deletePayable(id: string) {
  const response = await api.delete<FinanceListResponse>(`/api/payables/${id}`);
  return response.data;
}

export async function fetchReconciliation(asOfDate?: string, currency?: string) {
  const query = new URLSearchParams();
  if (asOfDate) query.set("as_of_date", String(asOfDate));
  if (currency) query.set("currency", currency);

  const url = `/api/accounting/reconciliation${query.toString() ? `?${query.toString()}` : ""}`;
  const response = await api.get<ReconciliationResponse>(url);
  return response.data;
}
