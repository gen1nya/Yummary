import { apiClient } from './client';
import type { ApiResponse } from '../types';

export interface Allergen {
  _id: string;
  name: {
    ru: string;
    en: string;
  };
  icon?: string;
  isDefault: boolean;
  userId?: string;
}

export const allergensApi = {
  getAll: async (): Promise<ApiResponse<Allergen[]>> => {
    const response = await apiClient.get<ApiResponse<Allergen[]>>('/allergens');
    return response.data;
  },
};
