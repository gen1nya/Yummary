import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { authService, AuthError } from '../services/authService.js';
import { RegisterRequest, LoginRequest, ApiResponse, AuthResponse } from '../types/index.js';

export class AuthController {
  async register(req: Request<object, object, RegisterRequest>, res: Response<ApiResponse<AuthResponse>>) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Ошибка валидации',
            details: errors.array(),
          },
        });
      }

      const result = await authService.register(req.body);

      return res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(400).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

      console.error('Register error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  async login(req: Request<object, object, LoginRequest>, res: Response<ApiResponse<AuthResponse>>) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Ошибка валидации',
            details: errors.array(),
          },
        });
      }

      const { email, password } = req.body;
      const result = await authService.login(email, password);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(401).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

      console.error('Login error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  async refresh(req: Request, res: Response<ApiResponse<{ accessToken: string; refreshToken: string }>>) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REFRESH_TOKEN',
            message: 'Refresh token не предоставлен',
          },
        });
      }

      const tokens = await authService.refreshTokens(refreshToken);

      return res.status(200).json({
        success: true,
        data: tokens,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(401).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

      console.error('Refresh error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  async logout(req: Request, res: Response<ApiResponse>) {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      return res.status(200).json({
        success: true,
      });
    } catch (error) {
      console.error('Logout error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  async checkEmail(req: Request, res: Response<ApiResponse<{ available: boolean }>>) {
    try {
      const { email } = req.query;

      if (!email || typeof email !== 'string') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email обязателен',
          },
        });
      }

      const available = await authService.checkEmailAvailable(email);

      return res.status(200).json({
        success: true,
        data: { available },
      });
    } catch (error) {
      console.error('Check email error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  async checkNickname(req: Request, res: Response<ApiResponse<{ available: boolean }>>) {
    try {
      const { nickname } = req.query;

      if (!nickname || typeof nickname !== 'string') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Nickname обязателен',
          },
        });
      }

      const available = await authService.checkNicknameAvailable(nickname);

      return res.status(200).json({
        success: true,
        data: { available },
      });
    } catch (error) {
      console.error('Check nickname error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }
}

export const authController = new AuthController();
