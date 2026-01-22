import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from '../types/index.js';

export interface IUserDocument extends Omit<IUser, '_id'>, Document {}

const userSchema = new Schema<IUserDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    nickname: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    avatar: {
      type: String,
      default: undefined,
    },
    twoFactorSecret: {
      type: String,
      default: undefined,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    language: {
      type: String,
      enum: ['ru', 'en'],
      default: 'ru',
    },
    recipesCount: {
      type: Number,
      default: 0,
    },
    followers: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    following: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    consents: {
      privacyPolicy: {
        accepted: { type: Boolean, required: true },
        acceptedAt: { type: Date },
        version: { type: String, required: true },
      },
      cookies: {
        accepted: { type: Boolean, default: false },
        preferences: {
          necessary: { type: Boolean, default: true },
          functional: { type: Boolean, default: false },
          analytics: { type: Boolean, default: false },
        },
      },
      dataProcessing: {
        accepted: { type: Boolean, required: true },
        acceptedAt: { type: Date },
      },
    },
  },
  {
    timestamps: true,
  }
);

// Additional indexes (email and nickname already have unique indexes from field definitions)
userSchema.index({ createdAt: -1 });

export const User = mongoose.model<IUserDocument>('User', userSchema);
