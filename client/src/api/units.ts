import { apiClient } from './client';
import type { ApiResponse } from '../types';

export interface Unit {
  _id: string;
  name: {
    ru: string;
    en: string;
  };
  shortName: {
    ru: string;
    en: string;
  };
  isDefault: boolean;
  userId?: string;
}

export const unitsApi = {
  getAll: async (): Promise<ApiResponse<Unit[]>> => {
    const response = await apiClient.get<ApiResponse<Unit[]>>('/units');
    return response.data;
  },
};
