import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AddMissingResult, RecipeView } from '@/features/recipes/api';
import { useAddMissing, useCookPreview } from '@/features/recipes/queries';
import { formatAmount } from '@/lib/format';

interface CookDialogProps {
  recipe: RecipeView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function clampServings(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(20, Math.max(1, Math.round(value)));
}

export function CookDialog({ recipe, open, onOpenChange }: CookDialogProps) {
  const [servingsInput, setServingsInput] = useState(String(recipe.baseServings));
  const [result, setResult] = useState<AddMissingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsedServings = Number(servingsInput);
  const servings = clampServings(parsedServings === 0 ? 1 : parsedServings, recipe.baseServings);

  const preview = useCookPreview(recipe.id, servings, open);
  const addMissing = useAddMissing(recipe.id);

  useEffect(() => {
    if (open) {
      setServingsInput(String(recipe.baseServings));
      setResult(null);
      setError(null);
    }
  }, [open, recipe.baseServings]);

  async function handleAddMissing() {
    setError(null);
    try {
      const response = await addMissing.mutateAsync({ servings });
      setResult(response);
    } catch {
      setError('No se pudieron añadir los ingredientes. Inténtalo de nuevo.');
    }
  }

  const missingIngredients = preview.data?.ingredients.filter((item) => item.missing) ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Cocinar {recipe.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="w-32 space-y-1.5">
            <Label htmlFor="cook-servings">Raciones</Label>
            <Input
              id="cook-servings"
              type="number"
              inputMode="numeric"
              min="1"
              max="20"
              value={servingsInput}
              onChange={(event) => setServingsInput(event.target.value)}
              onBlur={() => setServingsInput(String(servings))}
            />
          </div>

          {preview.isLoading ? (
            <p role="status" className="text-sm text-neutral-600">
              Calculando lo que falta…
            </p>
          ) : null}

          {preview.error ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              No se pudo calcular lo que falta. Inténtalo de nuevo.
            </p>
          ) : null}

          {preview.data ? (
            <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200">
              {preview.data.ingredients.map((ingredient) => (
                <li key={ingredient.name} className="space-y-1 px-3 py-2.5 text-sm">
                  <p className="font-medium text-neutral-900">{ingredient.name}</p>
                  <p className="text-neutral-600">
                    Necesitas: {formatAmount(ingredient.required.amount, ingredient.required.unit)}
                    {ingredient.have
                      ? ` · Tienes: ${formatAmount(ingredient.have.amount, ingredient.have.unit)}`
                      : ''}
                  </p>
                  {ingredient.missing ? (
                    <p className="font-medium text-amber-900">
                      Falta: {formatAmount(ingredient.missing.amount, ingredient.missing.unit)} de{' '}
                      {ingredient.name.toLowerCase()}
                    </p>
                  ) : (
                    <p className="font-medium text-green-800">No falta nada</p>
                  )}
                </li>
              ))}
            </ul>
          ) : null}

          {preview.data && missingIngredients.length === 0 ? (
            <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-900">
              Tienes todo lo necesario para esta receta.
            </p>
          ) : null}

          {result ? (
            <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-900">
              {result.added.length === 0
                ? 'No faltaba nada que añadir'
                : `${result.added.length} ${
                    result.added.length === 1 ? 'ingrediente añadido' : 'ingredientes añadidos'
                  }`}
            </p>
          ) : null}

          {error ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          ) : null}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cerrar
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={handleAddMissing}
              disabled={
                addMissing.isPending || !preview.data || missingIngredients.length === 0
              }
            >
              {addMissing.isPending ? 'Añadiendo…' : 'Añadir a la lista'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
