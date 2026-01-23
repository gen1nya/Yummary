import { Recipe, IRecipe, User } from '../models/index.js';
import { Types, FilterQuery } from 'mongoose';

export interface CreateRecipeData {
  title: string;
  description?: string;
  sourceUrl?: string;
  image?: string;
  imageSource?: 'upload' | 'url';
  categoryIds?: string[];
  tags?: string[];
  allergenIds?: string[];
  ingredients?: Array<{
    name: string;
    amount: number | null;
    unit: string;
    order: number;
  }>;
  steps?: Array<{
    order: number;
    text: string;
    image?: string;
  }>;
  servings?: number;
  cookingTime?: number;
  nutrition?: {
    calories?: number;
    protein?: number;
    fat?: number;
    carbs?: number;
  };
  comment?: string;
  language?: string;
  isPublic?: boolean;
}

export interface RecipeFilters {
  categoryId?: string;
  tag?: string;
  search?: string;
  isPublic?: boolean;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'title' | 'cookingTime';
  sortOrder?: 'asc' | 'desc';
}

export class RecipeService {
  // Get user's recipes with filters
  async getUserRecipes(
    userId: string,
    filters: RecipeFilters = {},
    pagination: PaginationOptions = {}
  ): Promise<{ recipes: IRecipe[]; total: number; page: number; totalPages: number }> {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const skip = (page - 1) * limit;

    const query: FilterQuery<IRecipe> = { userId: new Types.ObjectId(userId) };

    // Apply filters
    if (filters.categoryId) {
      query.categoryIds = new Types.ObjectId(filters.categoryId);
    }
    if (filters.tag) {
      query.tags = filters.tag;
    }
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const sortOptions: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };

    const [recipes, total] = await Promise.all([
      Recipe.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .populate('categoryIds', 'name icon')
        .lean(),
      Recipe.countDocuments(query),
    ]);

    return {
      recipes,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get single recipe
  async getRecipeById(recipeId: string, userId?: string): Promise<IRecipe | null> {
    const recipe = await Recipe.findById(recipeId)
      .populate('categoryIds', 'name icon color')
      .populate('allergenIds', 'name icon')
      .lean();

    if (!recipe) return null;

    // Check access: user's own recipe OR public recipe
    const isOwner = userId && recipe.userId.toString() === userId;
    const isPublic = recipe.isPublic;

    if (!isOwner && !isPublic) {
      return null;
    }

    return recipe;
  }

  // Create recipe
  async createRecipe(userId: string, data: CreateRecipeData): Promise<IRecipe> {
    const recipe = new Recipe({
      userId: new Types.ObjectId(userId),
      title: data.title,
      description: data.description,
      sourceUrl: data.sourceUrl,
      image: data.image,
      imageSource: data.imageSource,
      categoryIds: data.categoryIds?.map((id) => new Types.ObjectId(id)) || [],
      tags: data.tags?.slice(0, 10) || [], // Max 10 tags
      allergenIds: data.allergenIds?.map((id) => new Types.ObjectId(id)) || [],
      ingredients: data.ingredients?.map((ing, idx) => ({
        ...ing,
        order: ing.order ?? idx + 1,
      })) || [],
      steps: data.steps?.slice(0, 30).map((step, idx) => ({
        ...step,
        order: step.order ?? idx + 1,
      })) || [],
      servings: data.servings,
      cookingTime: data.cookingTime,
      nutrition: data.nutrition,
      comment: data.comment,
      language: data.language || 'ru',
      isPublic: data.isPublic || false,
    });

    await recipe.save();

    // Update user's recipe count
    await User.updateOne(
      { _id: new Types.ObjectId(userId) },
      { $inc: { recipesCount: 1 } }
    );

    return recipe.toObject();
  }

  // Update recipe
  async updateRecipe(
    recipeId: string,
    userId: string,
    data: Partial<CreateRecipeData>
  ): Promise<IRecipe | null> {
    const updateData: Record<string, unknown> = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.sourceUrl !== undefined) updateData.sourceUrl = data.sourceUrl;
    if (data.image !== undefined) updateData.image = data.image;
    if (data.imageSource !== undefined) updateData.imageSource = data.imageSource;
    if (data.categoryIds !== undefined) {
      updateData.categoryIds = data.categoryIds.map((id) => new Types.ObjectId(id));
    }
    if (data.tags !== undefined) updateData.tags = data.tags.slice(0, 10);
    if (data.allergenIds !== undefined) {
      updateData.allergenIds = data.allergenIds.map((id) => new Types.ObjectId(id));
    }
    if (data.ingredients !== undefined) {
      updateData.ingredients = data.ingredients.map((ing, idx) => ({
        ...ing,
        order: ing.order ?? idx + 1,
      }));
    }
    if (data.steps !== undefined) {
      updateData.steps = data.steps.slice(0, 30).map((step, idx) => ({
        ...step,
        order: step.order ?? idx + 1,
      }));
    }
    if (data.servings !== undefined) updateData.servings = data.servings;
    if (data.cookingTime !== undefined) updateData.cookingTime = data.cookingTime;
    if (data.nutrition !== undefined) updateData.nutrition = data.nutrition;
    if (data.comment !== undefined) updateData.comment = data.comment;
    if (data.language !== undefined) updateData.language = data.language;
    if (data.isPublic !== undefined) updateData.isPublic = data.isPublic;

    const recipe = await Recipe.findOneAndUpdate(
      {
        _id: new Types.ObjectId(recipeId),
        userId: new Types.ObjectId(userId),
      },
      { $set: updateData },
      { new: true }
    )
      .populate('categoryIds', 'name icon color')
      .populate('allergenIds', 'name icon')
      .lean();

    return recipe;
  }

  // Delete recipe
  async deleteRecipe(recipeId: string, userId: string): Promise<boolean> {
    const result = await Recipe.deleteOne({
      _id: new Types.ObjectId(recipeId),
      userId: new Types.ObjectId(userId),
    });

    if (result.deletedCount > 0) {
      // Update user's recipe count
      await User.updateOne(
        { _id: new Types.ObjectId(userId) },
        { $inc: { recipesCount: -1 } }
      );
      return true;
    }

    return false;
  }

  // Get public recipes (for feed)
  async getPublicRecipes(
    pagination: PaginationOptions = {},
    excludeUserId?: string
  ): Promise<{ recipes: IRecipe[]; total: number; page: number; totalPages: number }> {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const skip = (page - 1) * limit;

    const query: FilterQuery<IRecipe> = { isPublic: true };
    if (excludeUserId) {
      query.userId = { $ne: new Types.ObjectId(excludeUserId) };
    }

    const sortOptions: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };

    const [recipes, total] = await Promise.all([
      Recipe.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .populate('categoryIds', 'name icon')
        .populate('userId', 'nickname avatar')
        .lean(),
      Recipe.countDocuments(query),
    ]);

    return {
      recipes,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}

export const recipeService = new RecipeService();
