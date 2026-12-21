import { apiClient } from '@/lib/api';
import type { Unit } from '@/lib/units';

export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: Unit;
}

export interface RecipeView {
  id: string;
  name: string;
  baseServings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  createdAt: string;
}

export interface RecipeSummary {
  id: string;
  name: string;
  baseServings: number;
  createdAt: string;
}

export interface RecipeInput {
  name: string;
  baseServings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface CookAmount {
  amount: number;
  unit: Unit;
}

export interface CookIngredient {
  name: string;
  required: CookAmount;
  have: CookAmount | null;
  missing: CookAmount | null;
}

export interface CookPreview {
  servings: number;
  ingredients: CookIngredient[];
}

export interface AddedLine {
  name: string;
  amount: number;
  unit: Unit;
  merged: boolean;
}

export interface AddMissingResult {
  added: AddedLine[];
}

interface RecipeListResponse {
  recipes: RecipeSummary[];
}

export async function fetchRecipes(): Promise<RecipeSummary[]> {
  const response = await apiClient<RecipeListResponse>('/api/v1/recipes');
  return response.recipes;
}

export function fetchRecipe(id: string): Promise<RecipeView> {
  return apiClient<RecipeView>(`/api/v1/recipes/${id}`);
}

export function createRecipe(input: RecipeInput): Promise<RecipeView> {
  return apiClient<RecipeView>('/api/v1/recipes', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateRecipe(id: string, input: RecipeInput): Promise<RecipeView> {
  return apiClient<RecipeView>(`/api/v1/recipes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteRecipe(id: string): Promise<void> {
  return apiClient<void>(`/api/v1/recipes/${id}`, { method: 'DELETE' });
}

export function fetchCookPreview(recipeId: string, servings: number): Promise<CookPreview> {
  return apiClient<CookPreview>(`/api/v1/recipes/${recipeId}/cook-preview`, {
    method: 'POST',
    body: JSON.stringify({ servings }),
  });
}

export function addMissingToShopping(
  recipeId: string,
  input: { servings: number },
): Promise<AddMissingResult> {
  return apiClient<AddMissingResult>(`/api/v1/recipes/${recipeId}/add-missing-to-list`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
