import api from '@/services/apiClient';

export async function fetchProviders(params?: { page?: number; limit?: number; q?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.q) query.set('q', params.q);
  const url = `/api/providers${query.toString() ? `?${query.toString()}` : ''}`;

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

export async function getProvider(id: string) {
  const res = await api.get(`/api/providers/${id}`);
  return res.data;
}

export async function createProvider(payload: any) {
  const res = await api.post('/api/providers', payload);
  return res.data;
}

export async function updateProvider(id: string, payload: any) {
  const res = await api.put(`/api/providers/${id}`, payload);
  return res.data;
}

export async function deleteProvider(id: string) {
  const res = await api.delete(`/api/providers/${id}`);
  return res.data;
}

export default {};
