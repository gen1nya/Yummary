import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAllergen {
  _id: Types.ObjectId;
  name: {
    ru: string;
    en: string;
  };
  icon?: string;
  isDefault: boolean;
  userId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAllergenDocument extends Omit<IAllergen, '_id'>, Document {}

const allergenSchema = new Schema<IAllergenDocument>(
  {
    name: {
      ru: { type: String, required: true, trim: true, maxlength: 50 },
      en: { type: String, required: true, trim: true, maxlength: 50 },
    },
    icon: {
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
  },
  {
    timestamps: true,
  }
);

// Indexes
allergenSchema.index({ isDefault: 1 });
allergenSchema.index({ userId: 1 });

export const Allergen = mongoose.model<IAllergenDocument>('Allergen', allergenSchema);
