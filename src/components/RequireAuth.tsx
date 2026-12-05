import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getMe } from '@/features/auth/api';
import { ApiError } from '@/lib/api';

export function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { data, error, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    retry: false,
    staleTime: 30_000,
  });

  if (isLoading) {
    return (
      <div role="status" className="p-6 text-center text-sm text-neutral-600">
        Cargando…
      </div>
    );
  }

  if (error instanceof ApiError && error.status === 401) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="p-6 text-center text-sm text-red-800">
        No se pudo cargar la sesión. Recarga la página para intentarlo de nuevo.
      </div>
    );
  }

  return <>{children}</>;
}
