import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { RequireAuth } from '@/components/RequireAuth';
import { LoginPage } from '@/routes/LoginPage';
import { PantryPage } from '@/routes/PantryPage';
import { RegisterPage } from '@/routes/RegisterPage';
import { ShoppingPage } from '@/routes/ShoppingPage';

function PlaceholderPage({ title }: { title: string }) {
  return <h1 className="text-xl font-semibold text-neutral-900">{title}</h1>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/pantry" element={<PantryPage />} />
        <Route path="/shopping" element={<ShoppingPage />} />
        <Route path="/recipes" element={<PlaceholderPage title="Recetas" />} />
        <Route path="/recipes/:id" element={<PlaceholderPage title="Receta" />} />
        <Route path="/settings" element={<PlaceholderPage title="Ajustes" />} />
      </Route>

      <Route path="*" element={<Navigate to="/pantry" replace />} />
    </Routes>
  );
}
