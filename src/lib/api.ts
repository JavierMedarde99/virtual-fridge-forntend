const rawBaseUrl = import.meta.env.VITE_API_URL ?? '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

interface ErrorPayload {
  error?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Cliente central de la API. Añade credenciales (cookie de sesión) y
 * traduce las respuestas de error del backend a `ApiError`.
 */
export async function apiClient<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers,
  });

  if (!response.ok) {
    let payload: ErrorPayload | undefined;
    try {
      payload = (await response.json()) as ErrorPayload;
    } catch {
      payload = undefined;
    }

    throw new ApiError(
      payload?.error?.message ?? 'Ha ocurrido un error inesperado',
      payload?.error?.code ?? 'UNKNOWN',
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
