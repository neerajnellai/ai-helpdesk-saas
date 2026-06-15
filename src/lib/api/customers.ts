import { api } from "./client";
import type { CustomerResponse, PageResponse } from "./types";

export const customerApi = {
  list: (q?: string, page = 0, size = 50) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (q) params.set("q", q);
    return api.get<PageResponse<CustomerResponse>>(`/customers?${params}`);
  },

  get: (id: number) => api.get<CustomerResponse>(`/customers/${id}`),

  create: (data: {
    email: string;
    name: string;
    phone?: string;
    company?: string;
  }) => api.post<CustomerResponse>("/customers", data),

  update: (
    id: number,
    data: { name?: string; phone?: string; company?: string },
  ) => api.put<CustomerResponse>(`/customers/${id}`, data),

  delete: (id: number) => api.delete<void>(`/customers/${id}`),
};
