import { apiClient } from '@/lib/api';
import type { Location, Unit } from '@/lib/units';

export interface PantryItem {
  id: string;
  productId: string;
  name: string;
  amount: number;
  unit: Unit;
  location: Location;
  expiresOn: string | null;
}

export interface PantryGroups {
  fridge: PantryItem[];
  freezer: PantryItem[];
  pantry: PantryItem[];
}

export interface ProductSuggestion {
  id: string;
  name: string;
}

export interface PantryItemInput {
  name: string;
  amount: number;
  unit: Unit;
  location?: Location;
  expiresOn?: string | null;
}

export interface PantryItemPatch {
  name?: string;
  amount?: number;
  unit?: Unit;
  location?: Location;
  expiresOn?: string | null;
}

export function fetchPantry(): Promise<PantryGroups> {
  return apiClient<PantryGroups>('/api/v1/pantry');
}

export function addPantryItem(input: PantryItemInput): Promise<PantryItem> {
  return apiClient<PantryItem>('/api/v1/pantry', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updatePantryItem(id: string, patch: PantryItemPatch): Promise<PantryItem> {
  return apiClient<PantryItem>(`/api/v1/pantry/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export function deletePantryItem(id: string): Promise<void> {
  return apiClient<void>(`/api/v1/pantry/${id}`, { method: 'DELETE' });
}

export function searchProducts(q: string): Promise<ProductSuggestion[]> {
  return apiClient<ProductSuggestion[]>(`/api/v1/products?q=${encodeURIComponent(q)}`);
}
