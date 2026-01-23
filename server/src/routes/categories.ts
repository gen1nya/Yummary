import { Router } from 'express';
import { categoryController } from '../controllers/categoryController.js';
import { optionalAuthMiddleware, authMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/categories - Get all categories (default + user's if authenticated)
router.get('/', optionalAuthMiddleware, categoryController.getCategories.bind(categoryController));

// GET /api/categories/defaults - Get default categories only
router.get('/defaults', categoryController.getDefaultCategories.bind(categoryController));

// GET /api/categories/:id - Get category by ID
router.get('/:id', categoryController.getCategoryById.bind(categoryController));

// POST /api/categories - Create custom category (requires auth)
router.post('/', authMiddleware, categoryController.createCategory.bind(categoryController));

// PUT /api/categories/:id - Update custom category (requires auth)
router.put('/:id', authMiddleware, categoryController.updateCategory.bind(categoryController));

// DELETE /api/categories/:id - Delete custom category (requires auth)
router.delete('/:id', authMiddleware, categoryController.deleteCategory.bind(categoryController));

export default router;
