import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { RequireAuth } from '@/components/RequireAuth';
import { LoginPage } from '@/routes/LoginPage';
import { PantryPage } from '@/routes/PantryPage';
import { RecipeDetailPage } from '@/routes/RecipeDetailPage';
import { RecipeFormPage } from '@/routes/RecipeFormPage';
import { RecipeListPage } from '@/routes/RecipeListPage';
import { RegisterPage } from '@/routes/RegisterPage';
import { SettingsPage } from '@/routes/SettingsPage';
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
        <Route path="/recipes" element={<RecipeListPage />} />
        <Route path="/recipes/new" element={<RecipeFormPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailPage />} />
        <Route path="/recipes/:id/edit" element={<RecipeFormPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/pantry" replace />} />
    </Routes>
  );
}
