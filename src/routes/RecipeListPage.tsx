import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useRecipes } from '@/features/recipes/queries';

export function RecipeListPage() {
  const { data, isLoading, error } = useRecipes();

  if (isLoading) {
    return (
      <p role="status" className="py-8 text-center text-sm text-neutral-600">
        Cargando recetas…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        No se pudieron cargar las recetas. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const recipes = data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-neutral-900">Recetas</h1>
        <Button asChild size="sm">
          <Link to="/recipes/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nueva receta
          </Link>
        </Button>
      </div>

      {recipes.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-6 text-center text-sm text-neutral-600">
          Todavía no hay recetas. Crea la primera con el botón Nueva receta.
        </p>
      ) : (
        <ul className="space-y-2">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <Link
                to={`/recipes/${recipe.id}`}
                className="block rounded-lg border border-neutral-200 bg-white px-4 py-3 hover:border-green-700"
              >
                <p className="font-medium text-neutral-900">{recipe.name}</p>
                <p className="text-sm text-neutral-600">
                  Para {recipe.baseServings}{' '}
                  {recipe.baseServings === 1 ? 'ración' : 'raciones'}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
