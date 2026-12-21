import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvite, fetchMembers, joinHousehold } from '@/features/households/api';
import { SettingsPage } from '@/routes/SettingsPage';
import { renderWithProviders } from '@/test/renderWithProviders';

vi.mock('@/features/households/api', () => ({
  fetchMembers: vi.fn(),
  createInvite: vi.fn(),
  joinHousehold: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(fetchMembers).mockResolvedValue({
    members: [
      { userId: 'u1', email: 'ana@example.com', role: 'owner' },
      { userId: 'u2', email: 'luis@example.com', role: 'member' },
    ],
  });
});

describe('SettingsPage', () => {
  it('lista los miembros con su rol', async () => {
    renderWithProviders(<SettingsPage />);

    expect(await screen.findByText('ana@example.com')).toBeInTheDocument();
    expect(screen.getByText('Propietario')).toBeInTheDocument();
    expect(screen.getByText('luis@example.com')).toBeInTheDocument();
    expect(screen.getByText('Miembro')).toBeInTheDocument();
  });

  it('genera una invitación y muestra el token', async () => {
    vi.mocked(createInvite).mockResolvedValue({
      token: 'token-invitacion',
      expiresAt: '2026-12-12T10:00:00.000Z',
    });

    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);

    await screen.findByText('ana@example.com');
    await user.type(screen.getByLabelText('Email del invitado'), 'luis@example.com');
    await user.click(screen.getByRole('button', { name: 'Generar invitación' }));

    expect(createInvite).toHaveBeenCalledWith('luis@example.com');
    expect(await screen.findByText('token-invitacion')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copiar token' })).toBeInTheDocument();
  });

  it('une al hogar con un token', async () => {
    vi.mocked(joinHousehold).mockResolvedValue({ householdId: 'household-1' });

    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);

    await screen.findByText('ana@example.com');
    await user.type(screen.getByLabelText('Token de invitación'), 'token-xyz');
    await user.click(screen.getByRole('button', { name: 'Unirme al hogar' }));

    expect(joinHousehold).toHaveBeenCalledWith('token-xyz');
    expect(await screen.findByText('Te has unido al hogar')).toBeInTheDocument();
  });
});
