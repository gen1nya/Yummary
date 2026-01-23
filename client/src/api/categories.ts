import { apiClient } from './client';
import type { ApiResponse } from '../types';

export interface Category {
  _id: string;
  name: {
    ru: string;
    en: string;
  };
  icon: string;
  color?: string;
  isDefault: boolean;
  userId?: string;
  order: number;
}

export const categoriesApi = {
  getAll: async (): Promise<ApiResponse<Category[]>> => {
    const response = await apiClient.get<ApiResponse<Category[]>>('/categories');
    return response.data;
  },

  getDefaults: async (): Promise<ApiResponse<Category[]>> => {
    const response = await apiClient.get<ApiResponse<Category[]>>('/categories/defaults');
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Category>> => {
    const response = await apiClient.get<ApiResponse<Category>>(`/categories/${id}`);
    return response.data;
  },

  create: async (data: { name: { ru: string; en: string }; icon: string; color?: string }): Promise<ApiResponse<Category>> => {
    const response = await apiClient.post<ApiResponse<Category>>('/categories', data);
    return response.data;
  },

  update: async (id: string, data: Partial<{ name: { ru: string; en: string }; icon: string; color?: string }>): Promise<ApiResponse<Category>> => {
    const response = await apiClient.put<ApiResponse<Category>>(`/categories/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response = await apiClient.delete<ApiResponse>(`/categories/${id}`);
    return response.data;
  },
};
