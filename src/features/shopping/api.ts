import type { PantryItem } from '@/features/pantry/api';
import { apiClient } from '@/lib/api';
import type { Unit } from '@/lib/units';

export type ShoppingSource = 'manual' | 'recipe';

export interface ShoppingLine {
  id: string;
  productId: string;
  name: string;
  amount: number;
  unit: Unit;
  source: ShoppingSource;
  addedBy: string;
  checkedAt: string | null;
}

export interface ShoppingGroups {
  pending: ShoppingLine[];
  done: ShoppingLine[];
}

export interface ShoppingLineInput {
  name: string;
  amount: number;
  unit: Unit;
}

export interface ShoppingLinePatch {
  amount?: number;
  unit?: Unit;
}

export function fetchShopping(): Promise<ShoppingGroups> {
  return apiClient<ShoppingGroups>('/api/v1/shopping');
}

export function addShoppingLine(input: ShoppingLineInput): Promise<ShoppingLine> {
  return apiClient<ShoppingLine>('/api/v1/shopping', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateShoppingLine(
  id: string,
  patch: ShoppingLinePatch,
): Promise<ShoppingLine> {
  return apiClient<ShoppingLine>(`/api/v1/shopping/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export function checkShoppingLine(id: string): Promise<PantryItem> {
  return apiClient<PantryItem>(`/api/v1/shopping/${id}/check`, { method: 'POST' });
}

export function deleteShoppingLine(id: string): Promise<void> {
  return apiClient<void>(`/api/v1/shopping/${id}`, { method: 'DELETE' });
}
