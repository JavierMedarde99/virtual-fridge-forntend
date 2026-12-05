import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shoppingKeys } from '@/features/shopping/queries';
import {
  addMissingToShopping,
  createRecipe,
  deleteRecipe,
  fetchCookPreview,
  fetchRecipe,
  fetchRecipes,
  updateRecipe,
  type RecipeInput,
} from './api';

export const recipeKeys = {
  all: ['recipes'] as const,
  detail: (id: string) => ['recipes', id] as const,
  preview: (id: string, servings: number) =>
    ['recipes', id, 'cook-preview', servings] as const,
};

export function useRecipes() {
  return useQuery({
    queryKey: recipeKeys.all,
    queryFn: fetchRecipes,
  });
}

export function useRecipe(id: string | undefined) {
  return useQuery({
    queryKey: recipeKeys.detail(id ?? ''),
    queryFn: () => fetchRecipe(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecipeInput) => createRecipe(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recipeKeys.all });
    },
  });
}

export function useUpdateRecipe(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecipeInput) => updateRecipe(id, input),
    onSuccess: (recipe) => {
      void queryClient.invalidateQueries({ queryKey: recipeKeys.all });
      void queryClient.invalidateQueries({ queryKey: recipeKeys.detail(recipe.id) });
    },
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteRecipe(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recipeKeys.all });
    },
  });
}

export function useCookPreview(recipeId: string, servings: number, enabled = true) {
  return useQuery({
    queryKey: recipeKeys.preview(recipeId, servings),
    queryFn: () => fetchCookPreview(recipeId, servings),
    enabled: enabled && Boolean(recipeId),
  });
}

export function useAddMissing(recipeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { servings: number }) => addMissingToShopping(recipeId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
    },
  });
}
