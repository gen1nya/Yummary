import { Router } from 'express';
import { recipeController } from '../controllers/recipeController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/recipes/public - Get public recipes feed (optional auth to exclude own)
router.get('/public', optionalAuthMiddleware, recipeController.getPublicRecipes.bind(recipeController));

// GET /api/recipes - Get user's recipes (requires auth)
router.get('/', authMiddleware, recipeController.getMyRecipes.bind(recipeController));

// GET /api/recipes/:id - Get single recipe (optional auth - checks access)
router.get('/:id', optionalAuthMiddleware, recipeController.getRecipe.bind(recipeController));

// POST /api/recipes - Create recipe (requires auth)
router.post('/', authMiddleware, recipeController.createRecipe.bind(recipeController));

// PUT /api/recipes/:id - Update recipe (requires auth)
router.put('/:id', authMiddleware, recipeController.updateRecipe.bind(recipeController));

// DELETE /api/recipes/:id - Delete recipe (requires auth)
router.delete('/:id', authMiddleware, recipeController.deleteRecipe.bind(recipeController));

export default router;
