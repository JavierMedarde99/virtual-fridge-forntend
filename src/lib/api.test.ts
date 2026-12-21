import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiClient } from './api';

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('apiClient', () => {
  it('traduce 401 a ApiError con code UNAUTHORIZED', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ error: { code: 'UNAUTHORIZED', message: 'no' } }, 401),
      ),
    );

    await expect(apiClient('/api/v1/me')).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });

  it('devuelve el JSON y envía credenciales', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ user: { id: 'u1' } }, 200));
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiClient('/api/v1/me')).resolves.toEqual({ user: { id: 'u1' } });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/me',
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('propaga el mensaje de error del servidor', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse(
          { error: { code: 'VALIDATION', message: 'El nombre es obligatorio' } },
          400,
        ),
      ),
    );

    const promise = apiClient('/api/v1/pantry', { method: 'POST' });
    await expect(promise).rejects.toBeInstanceOf(ApiError);
    await expect(promise).rejects.toThrow('El nombre es obligatorio');
  });

  it('trata una respuesta 204 como éxito sin cuerpo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    await expect(apiClient('/api/v1/pantry/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });
});
