import { ChevronLeft, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CookDialog } from '@/components/CookDialog';
import { Button } from '@/components/ui/button';
import { useDeleteRecipe, useRecipe } from '@/features/recipes/queries';
import { formatAmount } from '@/lib/format';

export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: recipe, isLoading, error } = useRecipe(id);
  const deleteRecipe = useDeleteRecipe();
  const [cookOpen, setCookOpen] = useState(false);

  if (isLoading) {
    return (
      <p role="status" className="py-8 text-center text-sm text-neutral-600">
        Cargando receta…
      </p>
    );
  }

  if (error || !recipe) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        No se pudo cargar la receta.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/recipes"
        className="inline-flex items-center gap-1 text-sm font-medium text-green-800"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Volver a recetas
      </Link>

      <div>
        <h1 className="text-xl font-bold text-neutral-900">{recipe.name}</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Para {recipe.baseServings} {recipe.baseServings === 1 ? 'ración' : 'raciones'}
        </p>
      </div>

      <section aria-labelledby="recipe-detail-ingredients">
        <h2
          id="recipe-detail-ingredients"
          className="mb-2 text-base font-semibold text-neutral-900"
        >
          Ingredientes
        </h2>
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {recipe.ingredients.map((ingredient) => (
            <li
              key={`${ingredient.name}-${ingredient.unit}`}
              className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
            >
              <span className="text-neutral-900">{ingredient.name}</span>
              <span className="shrink-0 text-neutral-600">
                {formatAmount(ingredient.amount, ingredient.unit)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recipe-detail-steps">
        <h2 id="recipe-detail-steps" className="mb-2 text-base font-semibold text-neutral-900">
          Pasos
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-neutral-900">
          {recipe.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button className="flex-1" onClick={() => setCookOpen(true)}>
          Cocinar
        </Button>
        <Button asChild variant="outline">
          <Link to={`/recipes/${recipe.id}/edit`}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Editar
          </Link>
        </Button>
        <Button
          variant="destructive"
          aria-label="Borrar receta"
          disabled={deleteRecipe.isPending}
          onClick={() => {
            if (window.confirm(`¿Borrar la receta ${recipe.name}?`)) {
              deleteRecipe.mutate(recipe.id, {
                onSuccess: () => navigate('/recipes'),
              });
            }
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <CookDialog recipe={recipe} open={cookOpen} onOpenChange={setCookOpen} />
    </div>
  );
}
