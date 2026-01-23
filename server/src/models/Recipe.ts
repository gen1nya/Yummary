import mongoose, { Schema, Document, Types } from 'mongoose';

// Ingredient subdocument
export interface IIngredient {
  _id: Types.ObjectId;
  name: string;
  amount: number | null; // null for "по вкусу"
  unit: string;
  order: number;
}

// Cooking step subdocument
export interface ICookingStep {
  _id: Types.ObjectId;
  order: number;
  text: string;
  image?: string;
}

// Nutrition info
export interface INutrition {
  calories?: number;
  protein?: number;
  fat?: number;
  carbs?: number;
}

export interface IRecipe {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  // Basic info
  title: string;
  description?: string;
  sourceUrl?: string;
  image?: string;
  imageSource?: 'upload' | 'url';

  // Categorization
  categoryIds: Types.ObjectId[];
  tags: string[];
  allergenIds: Types.ObjectId[];

  // Content
  ingredients: IIngredient[];
  steps: ICookingStep[];

  // Cooking info
  servings?: number;
  cookingTime?: number; // in minutes

  // Nutrition
  nutrition?: INutrition;

  // Additional
  comment?: string;
  language: string;

  // Privacy & social
  isPublic: boolean;
  likesCount: number;
  likedBy: Types.ObjectId[];

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface IRecipeDocument extends Omit<IRecipe, '_id'>, Document {}

const ingredientSchema = new Schema<IIngredient>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, default: null },
    unit: { type: String, trim: true, default: '' },
    order: { type: Number, required: true },
  },
  { _id: true }
);

const cookingStepSchema = new Schema<ICookingStep>(
  {
    order: { type: Number, required: true, min: 1, max: 30 },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    image: { type: String },
  },
  { _id: true }
);

const recipeSchema = new Schema<IRecipeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Basic info
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    sourceUrl: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    imageSource: {
      type: String,
      enum: ['upload', 'url'],
    },

    // Categorization
    categoryIds: [{
      type: Schema.Types.ObjectId,
      ref: 'Category',
    }],
    tags: [{
      type: String,
      trim: true,
      maxlength: 30,
    }],
    allergenIds: [{
      type: Schema.Types.ObjectId,
      ref: 'Allergen',
    }],

    // Content (embedded)
    ingredients: [ingredientSchema],
    steps: [cookingStepSchema],

    // Cooking info
    servings: {
      type: Number,
      min: 1,
      max: 100,
    },
    cookingTime: {
      type: Number,
      min: 1,
      max: 10000, // up to ~7 days
    },

    // Nutrition
    nutrition: {
      calories: { type: Number, min: 0 },
      protein: { type: Number, min: 0 },
      fat: { type: Number, min: 0 },
      carbs: { type: Number, min: 0 },
    },

    // Additional
    comment: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    language: {
      type: String,
      default: 'ru',
    },

    // Privacy & social
    isPublic: {
      type: Boolean,
      default: false,
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    likedBy: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  {
    timestamps: true,
  }
);

// Indexes
recipeSchema.index({ userId: 1, createdAt: -1 });
recipeSchema.index({ title: 'text', tags: 'text' });
recipeSchema.index({ categoryIds: 1 });
recipeSchema.index({ isPublic: 1, createdAt: -1 });
recipeSchema.index({ tags: 1 });
recipeSchema.index({ userId: 1, categoryIds: 1, createdAt: -1 });

export const Recipe = mongoose.model<IRecipeDocument>('Recipe', recipeSchema);
