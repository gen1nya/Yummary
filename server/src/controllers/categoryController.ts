import { Response } from 'express';
import { categoryService, CategoryError } from '../services/categoryService.js';
import { AuthRequest, ApiResponse } from '../types/index.js';
import { ICategory } from '../models/index.js';

export class CategoryController {
  // GET /api/categories - Get all categories (default + user's)
  async getCategories(req: AuthRequest, res: Response<ApiResponse<ICategory[]>>) {
    try {
      const userId = req.user?.userId;
      const categories = await categoryService.getCategories(userId);

      return res.json({
        success: true,
        data: categories,
      });
    } catch (error) {
      console.error('Get categories error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // GET /api/categories/:id - Get category by ID
  async getCategoryById(req: AuthRequest, res: Response<ApiResponse<ICategory>>) {
    try {
      const { id } = req.params;
      const category = await categoryService.getCategoryById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Категория не найдена',
          },
        });
      }

      return res.json({
        success: true,
        data: category,
      });
    } catch (error) {
      console.error('Get category by ID error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // GET /api/categories/defaults - Get default categories only
  async getDefaultCategories(_req: AuthRequest, res: Response<ApiResponse<ICategory[]>>) {
    try {
      const categories = await categoryService.getDefaultCategories();

      return res.json({
        success: true,
        data: categories,
      });
    } catch (error) {
      console.error('Get default categories error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // POST /api/categories - Create custom category
  async createCategory(req: AuthRequest, res: Response<ApiResponse<ICategory>>) {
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

      const { name, icon, color } = req.body;

      if (!name?.ru || !name?.en || !icon) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Название (ru, en) и иконка обязательны',
          },
        });
      }

      const category = await categoryService.createCategory(userId, { name, icon, color });

      return res.status(201).json({
        success: true,
        data: category,
      });
    } catch (error) {
      if (error instanceof CategoryError) {
        return res.status(400).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

      console.error('Create category error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // PUT /api/categories/:id - Update custom category
  async updateCategory(req: AuthRequest, res: Response<ApiResponse<ICategory>>) {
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
      const { name, icon, color } = req.body;

      const category = await categoryService.updateCategory(id, userId, { name, icon, color });

      if (!category) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Категория не найдена или недоступна',
          },
        });
      }

      return res.json({
        success: true,
        data: category,
      });
    } catch (error) {
      console.error('Update category error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Внутренняя ошибка сервера',
        },
      });
    }
  }

  // DELETE /api/categories/:id - Delete custom category
  async deleteCategory(req: AuthRequest, res: Response<ApiResponse>) {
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
      const deleted = await categoryService.deleteCategory(id, userId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Категория не найдена или недоступна',
          },
        });
      }

      return res.json({
        success: true,
      });
    } catch (error) {
      console.error('Delete category error:', error);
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

export const categoryController = new CategoryController();
