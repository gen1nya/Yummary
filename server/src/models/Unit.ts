import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IUnit {
  _id: Types.ObjectId;
  name: {
    ru: string;
    en: string;
  };
  shortName: {
    ru: string;
    en: string;
  };
  isDefault: boolean;
  userId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUnitDocument extends Omit<IUnit, '_id'>, Document {}

const unitSchema = new Schema<IUnitDocument>(
  {
    name: {
      ru: { type: String, required: true, trim: true, maxlength: 50 },
      en: { type: String, required: true, trim: true, maxlength: 50 },
    },
    shortName: {
      ru: { type: String, required: true, trim: true, maxlength: 10 },
      en: { type: String, required: true, trim: true, maxlength: 10 },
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
unitSchema.index({ isDefault: 1 });
unitSchema.index({ userId: 1 });

export const Unit = mongoose.model<IUnitDocument>('Unit', unitSchema);
