import { apiClient } from './client';
import type { ApiResponse, AuthResponse, RegisterData, LoginData } from '../types';

export const authApi = {
  register: async (data: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginData): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data;
  },

  refresh: async (refreshToken: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> => {
    const response = await apiClient.post<ApiResponse<{ accessToken: string; refreshToken: string }>>('/auth/refresh', {
      refreshToken,
    });
    return response.data;
  },

  logout: async (refreshToken: string): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>('/auth/logout', { refreshToken });
    return response.data;
  },

  checkEmail: async (email: string): Promise<ApiResponse<{ available: boolean }>> => {
    const response = await apiClient.get<ApiResponse<{ available: boolean }>>('/auth/check-email', {
      params: { email },
    });
    return response.data;
  },

  checkNickname: async (nickname: string): Promise<ApiResponse<{ available: boolean }>> => {
    const response = await apiClient.get<ApiResponse<{ available: boolean }>>('/auth/check-nickname', {
      params: { nickname },
    });
    return response.data;
  },
};
