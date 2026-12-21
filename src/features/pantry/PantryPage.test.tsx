import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import { PantryPage } from '@/routes/PantryPage';
import { addPantryItem, fetchPantry, searchProducts } from './api';
import type { PantryGroups, PantryItem } from './api';

vi.mock('./api', () => ({
  fetchPantry: vi.fn(),
  addPantryItem: vi.fn(),
  updatePantryItem: vi.fn(),
  deletePantryItem: vi.fn(),
  searchProducts: vi.fn(),
}));

const emptyGroups: PantryGroups = { fridge: [], freezer: [], pantry: [] };

function makeItem(overrides: Partial<PantryItem> = {}): PantryItem {
  return {
    id: 'item-1',
    productId: 'product-1',
    name: 'Leche',
    amount: 1000,
    unit: 'ml',
    location: 'fridge',
    expiresOn: null,
    ...overrides,
  };
}

beforeEach(() => {
  vi.mocked(searchProducts).mockResolvedValue([]);
});

describe('PantryPage', () => {
  it('muestra tres secciones y avisa de caducidad', async () => {
    const today = new Date().toISOString().slice(0, 10);
    vi.mocked(fetchPantry).mockResolvedValue({
      fridge: [makeItem({ expiresOn: today })],
      freezer: [makeItem({ id: 'item-2', name: 'Guisantes', location: 'freezer' })],
      pantry: [makeItem({ id: 'item-3', name: 'Arroz', location: 'pantry' })],
    });

    renderWithProviders(<PantryPage />);

    expect(await screen.findByRole('heading', { name: 'Nevera' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Congelador' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Despensa' })).toBeInTheDocument();
    expect(screen.getByText('Caduca hoy')).toBeInTheDocument();
  });

  it('añade un producto y refresca la lista', async () => {
    const arroz = makeItem({
      id: 'item-arroz',
      productId: 'product-arroz',
      name: 'Arroz',
      amount: 500,
      unit: 'g',
      location: 'pantry',
    });
    vi.mocked(fetchPantry)
      .mockResolvedValueOnce(emptyGroups)
      .mockResolvedValueOnce({ ...emptyGroups, pantry: [arroz] });
    vi.mocked(addPantryItem).mockResolvedValue(arroz);

    const user = userEvent.setup();
    renderWithProviders(<PantryPage />);

    await screen.findByRole('heading', { name: 'Nevera' });
    await user.click(screen.getByRole('button', { name: 'Añadir' }));
    await user.type(screen.getByLabelText('Nombre'), 'Arroz');
    await user.type(screen.getByLabelText('Cantidad'), '500');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(addPantryItem).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Arroz',
        amount: 500,
        unit: 'g',
        location: 'pantry',
      }),
    );
    expect(await screen.findByText('Arroz')).toBeInTheDocument();
  });

  it('muestra un contador por sección', async () => {
    vi.mocked(fetchPantry).mockResolvedValue({
      fridge: [makeItem(), makeItem({ id: 'item-2', name: 'Yogur' })],
      freezer: [],
      pantry: [],
    });

    renderWithProviders(<PantryPage />);

    expect(await screen.findByText('2 productos')).toBeInTheDocument();
    expect(screen.getAllByText('0 productos')).toHaveLength(2);
  });
});
