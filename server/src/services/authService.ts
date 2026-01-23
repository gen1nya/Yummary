import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { User, RefreshToken } from '../models/index.js';
import { config } from '../config/index.js';
import { RegisterRequest, IJwtPayload, AuthResponse } from '../types/index.js';

const PRIVACY_POLICY_VERSION = '1.0';

export class AuthService {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Check if email already exists
    const existingEmail = await User.findOne({ email: data.email.toLowerCase() });
    if (existingEmail) {
      throw new AuthError('EMAIL_EXISTS', 'Пользователь с таким email уже существует');
    }

    // Check if nickname already exists
    const existingNickname = await User.findOne({ nickname: data.nickname });
    if (existingNickname) {
      throw new AuthError('NICKNAME_EXISTS', 'Это имя уже занято');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, config.bcrypt.rounds);

    // Create user
    const user = new User({
      email: data.email.toLowerCase(),
      passwordHash,
      nickname: data.nickname,
      language: data.language || 'ru',
      consents: {
        privacyPolicy: {
          accepted: data.consents.privacyPolicy,
          acceptedAt: data.consents.privacyPolicy ? new Date() : undefined,
          version: PRIVACY_POLICY_VERSION,
        },
        cookies: {
          accepted: false,
          preferences: {
            necessary: true,
            functional: false,
            analytics: false,
          },
        },
        dataProcessing: {
          accepted: data.consents.dataProcessing,
          acceptedAt: data.consents.dataProcessing ? new Date() : undefined,
        },
      },
    });

    await user.save();

    // Generate tokens
    const tokens = await this.generateTokens(user._id.toString(), user.email);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        nickname: user.nickname,
        language: user.language,
      },
      tokens,
    };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new AuthError('INVALID_CREDENTIALS', 'Неверный email или пароль');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AuthError('INVALID_CREDENTIALS', 'Неверный email или пароль');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user._id.toString(), user.email);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        nickname: user.nickname,
        language: user.language,
      },
      tokens,
    };
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    // Find refresh token in database
    const storedToken = await RefreshToken.findOne({ token: refreshToken });
    if (!storedToken) {
      throw new AuthError('INVALID_REFRESH_TOKEN', 'Недействительный refresh token');
    }

    // Check if expired
    if (storedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw new AuthError('REFRESH_TOKEN_EXPIRED', 'Refresh token истёк');
    }

    // Verify token
    let payload: IJwtPayload;
    try {
      payload = jwt.verify(refreshToken, config.jwt.secret) as IJwtPayload;
    } catch {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw new AuthError('INVALID_REFRESH_TOKEN', 'Недействительный refresh token');
    }

    // Delete old refresh token
    await RefreshToken.deleteOne({ _id: storedToken._id });

    // Find user
    const user = await User.findById(payload.userId);
    if (!user) {
      throw new AuthError('USER_NOT_FOUND', 'Пользователь не найден');
    }

    // Generate new tokens
    return this.generateTokens(user._id.toString(), user.email);
  }

  async logout(refreshToken: string): Promise<void> {
    await RefreshToken.deleteOne({ token: refreshToken });
  }

  async logoutAll(userId: string): Promise<void> {
    await RefreshToken.deleteMany({ userId });
  }

  async checkEmailAvailable(email: string): Promise<boolean> {
    const existing = await User.findOne({ email: email.toLowerCase() });
    return !existing;
  }

  async checkNicknameAvailable(nickname: string): Promise<boolean> {
    const existing = await User.findOne({ nickname });
    return !existing;
  }

  private async generateTokens(userId: string, email: string): Promise<{ accessToken: string; refreshToken: string }> {
    const accessPayload: IJwtPayload = {
      userId,
      email,
      type: 'access',
    };

    const refreshPayload: IJwtPayload = {
      userId,
      email,
      type: 'refresh',
    };

    const accessToken = jwt.sign(accessPayload, config.jwt.secret, {
      expiresIn: config.jwt.accessExpiresIn as StringValue,
    });

    const refreshToken = jwt.sign(refreshPayload, config.jwt.secret, {
      expiresIn: config.jwt.refreshExpiresIn as StringValue,
    });

    // Calculate refresh token expiration
    const refreshExpiresIn = config.jwt.refreshExpiresIn;
    const expiresAt = new Date();
    if (refreshExpiresIn.endsWith('d')) {
      expiresAt.setDate(expiresAt.getDate() + parseInt(refreshExpiresIn));
    } else if (refreshExpiresIn.endsWith('h')) {
      expiresAt.setHours(expiresAt.getHours() + parseInt(refreshExpiresIn));
    }

    // Store refresh token
    await RefreshToken.create({
      userId,
      token: refreshToken,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }
}

export class AuthError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export const authService = new AuthService();
