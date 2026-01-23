import { apiClient } from './client';
import type { ApiResponse } from '../types';
import type { Category } from './categories';

export interface Ingredient {
  _id?: string;
  name: string;
  amount: number | null;
  unit: string;
  order: number;
}

export interface CookingStep {
  _id?: string;
  order: number;
  text: string;
  image?: string;
}

export interface Nutrition {
  calories?: number;
  protein?: number;
  fat?: number;
  carbs?: number;
}

export interface Recipe {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  sourceUrl?: string;
  image?: string;
  imageSource?: 'upload' | 'url';
  categoryIds: (string | Category)[];
  tags: string[];
  allergenIds: string[];
  ingredients: Ingredient[];
  steps: CookingStep[];
  servings?: number;
  cookingTime?: number;
  nutrition?: Nutrition;
  comment?: string;
  language: string;
  isPublic: boolean;
  likesCount: number;
  likedBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RecipeListResponse {
  recipes: Recipe[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateRecipeData {
  title: string;
  description?: string;
  sourceUrl?: string;
  image?: string;
  imageSource?: 'upload' | 'url';
  categoryIds?: string[];
  tags?: string[];
  allergenIds?: string[];
  ingredients?: Omit<Ingredient, '_id'>[];
  steps?: Omit<CookingStep, '_id'>[];
  servings?: number;
  cookingTime?: number;
  nutrition?: Nutrition;
  comment?: string;
  language?: string;
  isPublic?: boolean;
}

export interface RecipeFilters {
  categoryId?: string;
  tag?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'title' | 'cookingTime';
  sortOrder?: 'asc' | 'desc';
}

export const recipesApi = {
  getMyRecipes: async (filters: RecipeFilters = {}): Promise<ApiResponse<RecipeListResponse>> => {
    const params = new URLSearchParams();
    if (filters.categoryId) params.append('categoryId', filters.categoryId);
    if (filters.tag) params.append('tag', filters.tag);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<ApiResponse<RecipeListResponse>>(`/recipes?${params.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Recipe>> => {
    const response = await apiClient.get<ApiResponse<Recipe>>(`/recipes/${id}`);
    return response.data;
  },

  create: async (data: CreateRecipeData): Promise<ApiResponse<Recipe>> => {
    const response = await apiClient.post<ApiResponse<Recipe>>('/recipes', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateRecipeData>): Promise<ApiResponse<Recipe>> => {
    const response = await apiClient.put<ApiResponse<Recipe>>(`/recipes/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response = await apiClient.delete<ApiResponse>(`/recipes/${id}`);
    return response.data;
  },

  getPublic: async (filters: Omit<RecipeFilters, 'categoryId' | 'tag' | 'search'> = {}): Promise<ApiResponse<RecipeListResponse>> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<ApiResponse<RecipeListResponse>>(`/recipes/public?${params.toString()}`);
    return response.data;
  },
};
