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

// GET /api/auth/check-email - Check if email is available
router.get('/check-email', authController.checkEmail.bind(authController));

// GET /api/auth/check-nickname - Check if nickname is available
router.get('/check-nickname', authController.checkNickname.bind(authController));

export default router;
