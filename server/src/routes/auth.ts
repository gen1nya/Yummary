import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { registerValidation, loginValidation, refreshValidation } from '../middleware/validation.js';

const router = Router();

// POST /api/auth/register - Register a new user
router.post('/register', registerValidation, authController.register.bind(authController));

// POST /api/auth/login - Login
router.post('/login', loginValidation, authController.login.bind(authController));

// POST /api/auth/refresh - Refresh tokens
router.post('/refresh', refreshValidation, authController.refresh.bind(authController));

// POST /api/auth/logout - Logout
router.post('/logout', authController.logout.bind(authController));

export default router;
