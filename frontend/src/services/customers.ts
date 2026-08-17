import api from '@/services/apiClient';

export async function fetchCustomers(params?: { page?: number; limit?: number; q?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.q) query.set('q', params.q);
  const url = `/api/customers${query.toString() ? `?${query.toString()}` : ''}`;

  try {
    const res = await api.get(url);
    return res.data;
  } catch (error: any) {
    if (error?.response?.status === 403) {
      return {
        success: true,
        data: [],
        meta: { total: 0, page: params?.page || 1, limit: params?.limit || 20, pages: 0 }
      };
    }
    throw error;
  }
}

export async function getCustomer(id: string) {
  const res = await api.get(`/api/customers/${id}`);
  return res.data;
}

export async function createCustomer(payload: any) {
  const res = await api.post('/api/customers', payload);
  return res.data;
}

export async function updateCustomer(id: string, payload: any) {
  const res = await api.put(`/api/customers/${id}`, payload);
  return res.data;
}

export async function deleteCustomer(id: string) {
  const res = await api.delete(`/api/customers/${id}`);
  return res.data;
}

export default {};
