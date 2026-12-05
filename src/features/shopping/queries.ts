import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pantryKeys } from '@/features/pantry/queries';
import {
  addShoppingLine,
  checkShoppingLine,
  deleteShoppingLine,
  fetchShopping,
  updateShoppingLine,
  type ShoppingLineInput,
  type ShoppingLinePatch,
} from './api';

export const shoppingKeys = {
  all: ['shopping'] as const,
};

export function useShopping() {
  return useQuery({
    queryKey: shoppingKeys.all,
    queryFn: fetchShopping,
  });
}

export function useAddShoppingLine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ShoppingLineInput) => addShoppingLine(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
    },
  });
}

export function useUpdateShoppingLine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ShoppingLinePatch }) =>
      updateShoppingLine(id, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
    },
  });
}

export function useCheckShoppingLine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => checkShoppingLine(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
      void queryClient.invalidateQueries({ queryKey: pantryKeys.all });
    },
  });
}

export function useDeleteShoppingLine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteShoppingLine(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: shoppingKeys.all });
    },
  });
}
