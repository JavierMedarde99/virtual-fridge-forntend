import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ShoppingPage } from '@/routes/ShoppingPage';
import { renderWithProviders } from '@/test/renderWithProviders';
import {
  addShoppingLine,
  checkShoppingLine,
  deleteShoppingLine,
  fetchShopping,
  type ShoppingGroups,
  type ShoppingLine,
} from './api';

vi.mock('./api', () => ({
  fetchShopping: vi.fn(),
  addShoppingLine: vi.fn(),
  updateShoppingLine: vi.fn(),
  checkShoppingLine: vi.fn(),
  deleteShoppingLine: vi.fn(),
}));

const emptyGroups: ShoppingGroups = { pending: [], done: [] };

function makeLine(overrides: Partial<ShoppingLine> = {}): ShoppingLine {
  return {
    id: 'line-1',
    productId: 'product-1',
    name: 'Arroz',
    amount: 500,
    unit: 'g',
    source: 'manual',
    addedBy: 'user-1',
    checkedAt: null,
    ...overrides,
  };
}

beforeEach(() => {
  vi.mocked(checkShoppingLine).mockResolvedValue({} as never);
  vi.mocked(deleteShoppingLine).mockResolvedValue(undefined);
});

describe('ShoppingPage', () => {
  it('marcar comprado quita la línea de pendientes', async () => {
    const arroz = makeLine();
    vi.mocked(fetchShopping)
      .mockResolvedValueOnce({ pending: [arroz], done: [] })
      .mockResolvedValueOnce({
        pending: [],
        done: [{ ...arroz, checkedAt: new Date().toISOString() }],
      });

    const user = userEvent.setup();
    renderWithProviders(<ShoppingPage />);

    const checkbox = await screen.findByRole('checkbox', { name: 'Arroz' });
    await user.click(checkbox);

    expect(checkShoppingLine).toHaveBeenCalledWith('line-1');
    await waitFor(() =>
      expect(screen.queryByRole('checkbox', { name: 'Arroz' })).not.toBeInTheDocument(),
    );
  });

  it('muestra el origen receta', async () => {
    vi.mocked(fetchShopping).mockResolvedValue({
      pending: [makeLine({ name: 'Leche', source: 'recipe' })],
      done: [],
    });

    renderWithProviders(<ShoppingPage />);

    expect(await screen.findByText('De una receta')).toBeInTheDocument();
  });

  it('añade una línea manual y refresca la lista', async () => {
    const arroz = makeLine();
    vi.mocked(fetchShopping)
      .mockResolvedValueOnce(emptyGroups)
      .mockResolvedValueOnce({ pending: [arroz], done: [] });
    vi.mocked(addShoppingLine).mockResolvedValue(arroz);

    const user = userEvent.setup();
    renderWithProviders(<ShoppingPage />);

    await screen.findByRole('heading', { name: 'Lista de la compra' });
    await user.click(screen.getByRole('button', { name: 'Añadir' }));
    await user.type(screen.getByLabelText('Nombre'), 'Arroz');
    await user.type(screen.getByLabelText('Cantidad'), '500');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(addShoppingLine).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Arroz', amount: 500, unit: 'g' }),
    );
    expect(await screen.findByText('Arroz')).toBeInTheDocument();
  });
});
