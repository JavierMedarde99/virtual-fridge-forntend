import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CookDialog } from '@/components/CookDialog';
import { renderWithProviders } from '@/test/renderWithProviders';
import {
  addMissingToShopping,
  fetchCookPreview,
  type CookPreview,
  type RecipeView,
} from './api';

vi.mock('./api', () => ({
  fetchRecipes: vi.fn(),
  fetchRecipe: vi.fn(),
  createRecipe: vi.fn(),
  updateRecipe: vi.fn(),
  deleteRecipe: vi.fn(),
  fetchCookPreview: vi.fn(),
  addMissingToShopping: vi.fn(),
}));

const recipe: RecipeView = {
  id: 'recipe-1',
  name: 'Tortilla',
  baseServings: 4,
  ingredients: [
    { name: 'huevo', amount: 8, unit: 'ud' },
    { name: 'harina', amount: 1000, unit: 'g' },
  ],
  steps: ['Batir los huevos', 'Cuajar la tortilla'],
  createdAt: '2026-12-05T10:00:00.000Z',
};

const preview: CookPreview = {
  servings: 4,
  ingredients: [
    {
      name: 'huevo',
      required: { amount: 8, unit: 'ud' },
      have: { amount: 2, unit: 'ud' },
      missing: { amount: 6, unit: 'ud' },
    },
    {
      name: 'harina',
      required: { amount: 1000, unit: 'g' },
      have: null,
      missing: { amount: 1000, unit: 'g' },
    },
  ],
};

beforeEach(() => {
  vi.mocked(fetchCookPreview).mockResolvedValue(preview);
  vi.mocked(addMissingToShopping).mockResolvedValue({
    added: [
      { name: 'huevo', amount: 6, unit: 'ud', merged: false },
      { name: 'harina', amount: 1000, unit: 'g', merged: false },
    ],
  });
});

describe('CookDialog', () => {
  it('muestra los faltantes y añade a la lista', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CookDialog recipe={recipe} open onOpenChange={() => {}} />);

    expect(await screen.findByText('Falta: 6 ud de huevo')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Añadir a la lista' }));

    expect(addMissingToShopping).toHaveBeenCalledWith('recipe-1', { servings: 4 });
    expect(await screen.findByText('2 ingredientes añadidos')).toBeInTheDocument();
  });

  it('permite ajustar las raciones entre 1 y 20', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CookDialog recipe={recipe} open onOpenChange={() => {}} />);

    const servings = await screen.findByLabelText('Raciones');
    expect(servings).toHaveAttribute('min', '1');
    expect(servings).toHaveAttribute('max', '20');

    await user.clear(servings);
    await user.type(servings, '2');

    expect(fetchCookPreview).toHaveBeenLastCalledWith('recipe-1', 2);
  });
});
