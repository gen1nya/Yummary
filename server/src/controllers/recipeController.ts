import { Response } from 'express';
import { recipeService } from '../services/recipeService.js';
import { AuthRequest, ApiResponse } from '../types/index.js';
import { IRecipe } from '../models/index.js';

interface RecipeListResponse {
  recipes: IRecipe[];
  total: number;
  page: number;
  totalPages: number;
}

export class RecipeController {
  // GET /api/recipes - Get user's recipes
  async getMyRecipes(req: AuthRequest, res: Response<ApiResponse<RecipeListResponse>>) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Требуется авторизация',
          },
        });
      }

      const { categoryId, tag, search, page, limit, sortBy, sortOrder } = req.query;

      const result = await recipeService.getUserRecipes(
        userId,
        {
          categoryId: categoryId as string,
          tag: tag as string,
          search: search as string,
        },
        {
          page: page ? parseInt(page as string) : undefined,
          limit: limit ? parseInt(limit as string) : undefined,
          sortBy: sortBy as 'createdAt' | 'title' | 'cookingTime',
          sortOrder: sortOrder as 'asc' | 'desc',
        }
      );

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Get recipes error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // GET /api/recipes/:id - Get single recipe
  async getRecipe(req: AuthRequest, res: Response<ApiResponse<IRecipe>>) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const recipe = await recipeService.getRecipeById(id, userId);

      if (!recipe) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Рецепт не найден',
          },
        });
      }

      return res.json({
        success: true,
        data: recipe,
      });
    } catch (error) {
      console.error('Get recipe error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // POST /api/recipes - Create recipe
  async createRecipe(req: AuthRequest, res: Response<ApiResponse<IRecipe>>) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Требуется авторизация',
          },
        });
      }

      const { title } = req.body;

      if (!title || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Название рецепта обязательно',
          },
        });
      }

      const recipe = await recipeService.createRecipe(userId, req.body);

      return res.status(201).json({
        success: true,
        data: recipe,
      });
    } catch (error) {
      console.error('Create recipe error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // PUT /api/recipes/:id - Update recipe
  async updateRecipe(req: AuthRequest, res: Response<ApiResponse<IRecipe>>) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Требуется авторизация',
          },
        });
      }

      const { id } = req.params;

      const recipe = await recipeService.updateRecipe(id, userId, req.body);

      if (!recipe) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Рецепт не найден',
          },
        });
      }

      return res.json({
        success: true,
        data: recipe,
      });
    } catch (error) {
      console.error('Update recipe error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // DELETE /api/recipes/:id - Delete recipe
  async deleteRecipe(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Требуется авторизация',
          },
        });
      }

      const { id } = req.params;

      const deleted = await recipeService.deleteRecipe(id, userId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Рецепт не найден',
          },
        });
      }

      return res.json({
        success: true,
      });
    } catch (error) {
      console.error('Delete recipe error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // GET /api/recipes/public - Get public recipes feed
  async getPublicRecipes(req: AuthRequest, res: Response<ApiResponse<RecipeListResponse>>) {
    try {
      const userId = req.user?.userId;
      const { page, limit, sortBy, sortOrder } = req.query;

      const result = await recipeService.getPublicRecipes(
        {
          page: page ? parseInt(page as string) : undefined,
          limit: limit ? parseInt(limit as string) : undefined,
          sortBy: sortBy as 'createdAt' | 'title' | 'cookingTime',
          sortOrder: sortOrder as 'asc' | 'desc',
        },
        userId // Exclude user's own recipes from public feed
      );

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Get public recipes error:', error);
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

export const recipeController = new RecipeController();
