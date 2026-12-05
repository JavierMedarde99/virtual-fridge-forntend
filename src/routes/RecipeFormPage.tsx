import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { UNITS, type Unit } from '@/lib/units';
import { useCreateRecipe, useRecipe, useUpdateRecipe } from '@/features/recipes/queries';

interface IngredientRow {
  name: string;
  amount: string;
  unit: Unit;
}

interface FormErrors {
  name?: string;
  ingredients?: string;
  steps?: string;
}

function parseAmount(value: string): number {
  return Number(value.replace(',', '.'));
}

export function RecipeFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const recipeQuery = useRecipe(id);
  const createRecipe = useCreateRecipe();
  const updateRecipe = useUpdateRecipe(id ?? '');

  const [name, setName] = useState('');
  const [baseServings, setBaseServings] = useState('2');
  const [ingredients, setIngredients] = useState<IngredientRow[]>([
    { name: '', amount: '', unit: 'g' },
  ]);
  const [steps, setSteps] = useState<string[]>(['']);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const recipe = recipeQuery.data;
    if (!recipe) return;
    setName(recipe.name);
    setBaseServings(String(recipe.baseServings));
    setIngredients(
      recipe.ingredients.length > 0
        ? recipe.ingredients.map((ingredient) => ({
            name: ingredient.name,
            amount: String(ingredient.amount),
            unit: ingredient.unit,
          }))
        : [{ name: '', amount: '', unit: 'g' }],
    );
    setSteps(recipe.steps.length > 0 ? recipe.steps : ['']);
  }, [recipeQuery.data]);

  function updateIngredient(index: number, patch: Partial<IngredientRow>) {
    setIngredients((current) =>
      current.map((ingredient, position) =>
        position === index ? { ...ingredient, ...patch } : ingredient,
      ),
    );
  }

  function updateStep(index: number, value: string) {
    setSteps((current) => current.map((step, position) => (position === index ? value : step)));
  }

  function moveStep(index: number, direction: -1 | 1) {
    setSteps((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const currentValue = next[index];
      const targetValue = next[target];
      if (currentValue === undefined || targetValue === undefined) return current;
      next[index] = targetValue;
      next[target] = currentValue;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Escribe un nombre para la receta';
    }

    const validIngredients = ingredients.filter((ingredient) => {
      const amount = parseAmount(ingredient.amount);
      return ingredient.name.trim() !== '' && Number.isFinite(amount) && amount > 0;
    });
    const hasIncompleteIngredient = ingredients.some((ingredient) => {
      const hasName = ingredient.name.trim() !== '';
      const amount = parseAmount(ingredient.amount);
      const hasAmount = ingredient.amount.trim() !== '' && Number.isFinite(amount) && amount > 0;
      return (hasName || ingredient.amount.trim() !== '') && !(hasName && hasAmount);
    });
    if (hasIncompleteIngredient) {
      nextErrors.ingredients = 'Completa nombre y cantidad en cada ingrediente';
    } else if (validIngredients.length === 0) {
      nextErrors.ingredients = 'Añade al menos un ingrediente';
    }

    const validSteps = steps.map((step) => step.trim()).filter(Boolean);
    if (validSteps.length === 0) {
      nextErrors.steps = 'Añade al menos un paso';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const parsedBaseServings = Number(baseServings);
    const payload = {
      name: name.trim(),
      baseServings:
        Number.isFinite(parsedBaseServings) && parsedBaseServings > 0
          ? Math.round(parsedBaseServings)
          : 1,
      ingredients: validIngredients.map((ingredient) => ({
        name: ingredient.name.trim(),
        amount: parseAmount(ingredient.amount),
        unit: ingredient.unit,
      })),
      steps: validSteps,
    };

    try {
      const saved = isEditing && id
        ? await updateRecipe.mutateAsync(payload)
        : await createRecipe.mutateAsync(payload);
      navigate(`/recipes/${saved.id}`);
    } catch {
      setSubmitError('No se pudo guardar la receta. Inténtalo de nuevo.');
    }
  }

  if (isEditing && recipeQuery.isLoading) {
    return (
      <p role="status" className="py-8 text-center text-sm text-neutral-600">
        Cargando receta…
      </p>
    );
  }

  if (isEditing && recipeQuery.error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        No se pudo cargar la receta.
      </p>
    );
  }

  const pending = createRecipe.isPending || updateRecipe.isPending;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">
        {isEditing ? 'Editar receta' : 'Nueva receta'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="recipe-name">Nombre de la receta</Label>
          <Input
            id="recipe-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Tortilla de patata"
          />
          {errors.name ? (
            <p role="alert" className="text-sm text-red-800">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="w-36 space-y-1.5">
          <Label htmlFor="recipe-base-servings">Raciones base</Label>
          <Input
            id="recipe-base-servings"
            type="number"
            inputMode="numeric"
            min="1"
            value={baseServings}
            onChange={(event) => setBaseServings(event.target.value)}
          />
        </div>

        <section aria-labelledby="recipe-ingredients" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="recipe-ingredients" className="text-base font-semibold text-neutral-900">
              Ingredientes
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setIngredients((current) => [...current, { name: '', amount: '', unit: 'g' }])
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir ingrediente
            </Button>
          </div>

          {errors.ingredients ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {errors.ingredients}
            </p>
          ) : null}

          <ul className="space-y-3">
            {ingredients.map((ingredient, index) => (
              <li
                key={index}
                className="grid grid-cols-[1fr_5.5rem_4.5rem_auto] items-end gap-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor={`ingredient-name-${index}`}>Ingrediente {index + 1}</Label>
                  <Input
                    id={`ingredient-name-${index}`}
                    value={ingredient.name}
                    onChange={(event) => updateIngredient(index, { name: event.target.value })}
                    placeholder="Ej. Huevo"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`ingredient-amount-${index}`}>Cantidad {index + 1}</Label>
                  <Input
                    id={`ingredient-amount-${index}`}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={ingredient.amount}
                    onChange={(event) => updateIngredient(index, { amount: event.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`ingredient-unit-${index}`}>Unidad {index + 1}</Label>
                  <Select
                    id={`ingredient-unit-${index}`}
                    value={ingredient.unit}
                    onChange={(event) =>
                      updateIngredient(index, { unit: event.target.value as Unit })
                    }
                  >
                    {UNITS.map((unit) => (
                      <option key={unit.value} value={unit.value}>
                        {unit.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Quitar ingrediente ${index + 1}`}
                  disabled={ingredients.length === 1}
                  onClick={() =>
                    setIngredients((current) =>
                      current.length === 1
                        ? current
                        : current.filter((_, position) => position !== index),
                    )
                  }
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="recipe-steps" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="recipe-steps" className="text-base font-semibold text-neutral-900">
              Pasos
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSteps((current) => [...current, ''])}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir paso
            </Button>
          </div>

          {errors.steps ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {errors.steps}
            </p>
          ) : null}

          <ul className="space-y-3">
            {steps.map((step, index) => (
              <li key={index} className="flex items-end gap-2">
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor={`recipe-step-${index}`}>Paso {index + 1}</Label>
                  <Textarea
                    id={`recipe-step-${index}`}
                    value={step}
                    onChange={(event) => updateStep(index, event.target.value)}
                    placeholder="Describe este paso"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Subir paso ${index + 1}`}
                    disabled={index === 0}
                    onClick={() => moveStep(index, -1)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Bajar paso ${index + 1}`}
                    disabled={index === steps.length - 1}
                    onClick={() => moveStep(index, 1)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Quitar paso ${index + 1}`}
                    disabled={steps.length === 1}
                    onClick={() =>
                      setSteps((current) =>
                        current.length === 1
                          ? current
                          : current.filter((_, position) => position !== index),
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {submitError ? (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {submitError}
          </p>
        ) : null}

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => navigate(-1)}
          >
            Cancelar
          </Button>
          <Button type="submit" className="flex-1" disabled={pending}>
            {pending
              ? 'Guardando…'
              : isEditing
                ? 'Guardar cambios'
                : 'Guardar receta'}
          </Button>
        </div>
      </form>
    </div>
  );
}
