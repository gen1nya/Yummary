import { Router, Response } from 'express';
import { Unit, IUnit } from '../models/index.js';
import { AuthRequest, ApiResponse } from '../types/index.js';
import { optionalAuthMiddleware } from '../middleware/auth.js';
import { Types } from 'mongoose';

const router = Router();

// GET /api/units - Get all units (default + user's)
router.get('/', optionalAuthMiddleware, async (req: AuthRequest, res: Response<ApiResponse<IUnit[]>>) => {
  try {
    const userId = req.user?.userId;
    const query = userId
      ? { $or: [{ isDefault: true }, { userId: new Types.ObjectId(userId) }] }
      : { isDefault: true };

    const units = await Unit.find(query).sort({ isDefault: -1, 'name.ru': 1 }).lean();

    return res.json({
      success: true,
      data: units,
    });
  } catch (error) {
    console.error('Get units error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Внутренняя ошибка сервера',
      },
    });
  }
});

export default router;
