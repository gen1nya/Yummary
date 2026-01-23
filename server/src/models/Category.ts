import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICategory {
  _id: Types.ObjectId;
  name: {
    ru: string;
    en: string;
  };
  icon: string;
  color?: string;
  isDefault: boolean;
  userId?: Types.ObjectId;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryDocument extends Omit<ICategory, '_id'>, Document {}

const categorySchema = new Schema<ICategoryDocument>(
  {
    name: {
      ru: { type: String, required: true, trim: true, maxlength: 50 },
      en: { type: String, required: true, trim: true, maxlength: 50 },
    },
    icon: {
      type: String,
      required: true,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: undefined,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
categorySchema.index({ isDefault: 1, order: 1 });
categorySchema.index({ userId: 1, order: 1 });

export const Category = mongoose.model<ICategoryDocument>('Category', categorySchema);
