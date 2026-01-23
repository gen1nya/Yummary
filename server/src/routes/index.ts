import { Router } from 'express';
import authRoutes from './auth.js';
import categoriesRoutes from './categories.js';
import recipesRoutes from './recipes.js';
import allergensRoutes from './allergens.js';
import unitsRoutes from './units.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoriesRoutes);
router.use('/recipes', recipesRoutes);
router.use('/allergens', allergensRoutes);
router.use('/units', unitsRoutes);

// Health check
router.get('/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
