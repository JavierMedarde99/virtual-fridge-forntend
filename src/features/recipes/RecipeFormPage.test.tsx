import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RecipeFormPage } from '@/routes/RecipeFormPage';
import { renderWithProviders } from '@/test/renderWithProviders';
import { createRecipe, updateRecipe } from './api';

vi.mock('./api', () => ({
  fetchRecipes: vi.fn(),
  fetchRecipe: vi.fn(),
  createRecipe: vi.fn(),
  updateRecipe: vi.fn(),
  deleteRecipe: vi.fn(),
  fetchCookPreview: vi.fn(),
  addMissingToShopping: vi.fn(),
}));

describe('RecipeFormPage', () => {
  it('exige ingredientes y pasos al guardar vacío', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RecipeFormPage />, { route: '/recipes/new' });

    await user.click(screen.getByRole('button', { name: 'Guardar receta' }));

    expect(await screen.findByText('Añade al menos un ingrediente')).toBeInTheDocument();
    expect(screen.getByText('Añade al menos un paso')).toBeInTheDocument();
    expect(createRecipe).not.toHaveBeenCalled();
  });

  it('no guarda ingredientes a medias', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RecipeFormPage />, { route: '/recipes/new' });

    await user.type(screen.getByLabelText('Nombre de la receta'), 'Tortilla');
    await user.type(screen.getByLabelText('Ingrediente 1'), 'Huevo');
    await user.type(screen.getByLabelText('Paso 1'), 'Batir los huevos');
    await user.click(screen.getByRole('button', { name: 'Guardar receta' }));

    expect(
      await screen.findByText('Completa nombre y cantidad en cada ingrediente'),
    ).toBeInTheDocument();
    expect(createRecipe).not.toHaveBeenCalled();
  });

  it('crea una receta con ingredientes y pasos válidos', async () => {
    vi.mocked(createRecipe).mockResolvedValue({
      id: 'recipe-1',
      name: 'Tortilla',
      baseServings: 2,
      ingredients: [{ name: 'Huevo', amount: 4, unit: 'ud' }],
      steps: ['Batir los huevos'],
      createdAt: '2026-12-05T10:00:00.000Z',
    });

    const user = userEvent.setup();
    renderWithProviders(<RecipeFormPage />, { route: '/recipes/new' });

    await user.type(screen.getByLabelText('Nombre de la receta'), 'Tortilla');
    await user.type(screen.getByLabelText('Ingrediente 1'), 'Huevo');
    await user.type(screen.getByLabelText('Cantidad 1'), '4');
    await user.selectOptions(screen.getByLabelText('Unidad 1'), 'ud');
    await user.type(screen.getByLabelText('Paso 1'), 'Batir los huevos');
    await user.click(screen.getByRole('button', { name: 'Guardar receta' }));

    expect(createRecipe).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Tortilla',
        baseServings: 2,
        ingredients: [{ name: 'Huevo', amount: 4, unit: 'ud' }],
        steps: ['Batir los huevos'],
      }),
    );
    expect(updateRecipe).not.toHaveBeenCalled();
  });
});
