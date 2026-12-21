import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addPantryItem,
  deletePantryItem,
  fetchPantry,
  updatePantryItem,
  type PantryItemInput,
  type PantryItemPatch,
} from './api';

export const pantryKeys = {
  all: ['pantry'] as const,
  products: (q: string) => ['products', q] as const,
};

export function usePantry() {
  return useQuery({
    queryKey: pantryKeys.all,
    queryFn: fetchPantry,
  });
}

export function useAddPantryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PantryItemInput) => addPantryItem(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pantryKeys.all });
    },
  });
}

export function useUpdatePantryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: PantryItemPatch }) =>
      updatePantryItem(id, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pantryKeys.all });
    },
  });
}

export function useDeletePantryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePantryItem(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: pantryKeys.all });
    },
  });
}
