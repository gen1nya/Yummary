import { Category, ICategory } from '../models/index.js';
import { Types } from 'mongoose';

export class CategoryService {
  // Get all categories (default + user's custom)
  async getCategories(userId?: string): Promise<ICategory[]> {
    const query = userId
      ? { $or: [{ isDefault: true }, { userId: new Types.ObjectId(userId) }] }
      : { isDefault: true };

    return Category.find(query).sort({ isDefault: -1, order: 1 }).lean();
  }

  // Get default categories only
  async getDefaultCategories(): Promise<ICategory[]> {
    return Category.find({ isDefault: true }).sort({ order: 1 }).lean();
  }

  // Get single category
  async getCategoryById(id: string): Promise<ICategory | null> {
    return Category.findById(id).lean();
  }

  // Create custom category for user
  async createCategory(
    userId: string,
    data: { name: { ru: string; en: string }; icon: string; color?: string }
  ): Promise<ICategory> {
    // Count user's custom categories
    const customCount = await Category.countDocuments({
      userId: new Types.ObjectId(userId),
    });

    if (customCount >= 20) {
      throw new CategoryError('MAX_CATEGORIES_REACHED', 'Достигнут лимит пользовательских категорий (20)');
    }

    // Get max order for user's categories
    const maxOrder = await Category.findOne({ userId: new Types.ObjectId(userId) })
      .sort({ order: -1 })
      .select('order')
      .lean();

    const category = new Category({
      name: data.name,
      icon: data.icon,
      color: data.color,
      isDefault: false,
      userId: new Types.ObjectId(userId),
      order: (maxOrder?.order ?? 100) + 1,
    });

    await category.save();
    return category.toObject();
  }

  // Update custom category
  async updateCategory(
    categoryId: string,
    userId: string,
    data: { name?: { ru: string; en: string }; icon?: string; color?: string }
  ): Promise<ICategory | null> {
    const category = await Category.findOneAndUpdate(
      {
        _id: new Types.ObjectId(categoryId),
        userId: new Types.ObjectId(userId),
        isDefault: false,
      },
      { $set: data },
      { new: true }
    ).lean();

    return category;
  }

  // Delete custom category
  async deleteCategory(categoryId: string, userId: string): Promise<boolean> {
    const result = await Category.deleteOne({
      _id: new Types.ObjectId(categoryId),
      userId: new Types.ObjectId(userId),
      isDefault: false,
    });

    return result.deletedCount > 0;
  }

  // Reorder categories
  async reorderCategories(userId: string, categoryIds: string[]): Promise<void> {
    const bulkOps = categoryIds.map((id, index) => ({
      updateOne: {
        filter: {
          _id: new Types.ObjectId(id),
          userId: new Types.ObjectId(userId),
        },
        update: { $set: { order: index + 1 } },
      },
    }));

    await Category.bulkWrite(bulkOps);
  }
}

export class CategoryError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'CategoryError';
  }
}

export const categoryService = new CategoryService();
