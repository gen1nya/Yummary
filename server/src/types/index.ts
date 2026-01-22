import { Request } from 'express';
import { Types } from 'mongoose';

// User types
export interface IUser {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  nickname: string;
  avatar?: string;
  twoFactorSecret?: string;
  twoFactorEnabled: boolean;
  language: 'ru' | 'en';
  recipesCount: number;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  consents: {
    privacyPolicy: {
      accepted: boolean;
      acceptedAt?: Date;
      version: string;
    };
    cookies: {
      accepted: boolean;
      preferences: {
        necessary: boolean;
        functional: boolean;
        analytics: boolean;
      };
    };
    dataProcessing: {
      accepted: boolean;
      acceptedAt?: Date;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

// JWT Payload
export interface IJwtPayload {
  userId: string;
  email: string;
  type: 'access' | 'refresh';
}

// Auth request with user
export interface AuthRequest extends Request {
  user?: IJwtPayload;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// Registration request
export interface RegisterRequest {
  email: string;
  password: string;
  nickname: string;
  language?: 'ru' | 'en';
  consents: {
    privacyPolicy: boolean;
    dataProcessing: boolean;
  };
}

// Login request
export interface LoginRequest {
  email: string;
  password: string;
}

// Auth response
export interface AuthResponse {
  user: {
    id: string;
    email: string;
    nickname: string;
    language: 'ru' | 'en';
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}
