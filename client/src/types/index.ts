export interface User {
  id: string;
  email: string;
  nickname: string;
  language: 'ru' | 'en';
}

export interface AuthResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface RegisterData {
  email: string;
  password: string;
  nickname: string;
  language?: 'ru' | 'en';
  consents: {
    privacyPolicy: boolean;
    dataProcessing: boolean;
  };
}

export interface LoginData {
  email: string;
  password: string;
}
