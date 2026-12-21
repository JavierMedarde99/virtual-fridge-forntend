import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AmountField } from '@/components/AmountField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useAddShoppingLine,
  useCheckShoppingLine,
  useDeleteShoppingLine,
  useShopping,
} from '@/features/shopping/queries';
import { formatAmount } from '@/lib/format';
import type { Unit } from '@/lib/units';

function AddShoppingDialog({ onClose }: { onClose: () => void }) {
  const addLine = useAddShoppingLine();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState<Unit>('g');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const parsedAmount = Number(amount.replace(',', '.'));

    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Escribe un nombre y una cantidad mayor que cero');
      return;
    }

    try {
      await addLine.mutateAsync({ name: name.trim(), amount: parsedAmount, unit });
      onClose();
    } catch {
      setError('No se pudo añadir el producto. Inténtalo de nuevo.');
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Añadir a la lista</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="shopping-name">Nombre</Label>
            <Input
              id="shopping-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Arroz"
            />
          </div>

          <AmountField
            id="shopping-amount"
            amount={amount}
            unit={unit}
            onAmountChange={setAmount}
            onUnitChange={setUnit}
          />

          {error ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          ) : null}

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={addLine.isPending}>
              {addLine.isPending ? 'Guardando…' : 'Guardar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ShoppingPage() {
  const { data, isLoading, error } = useShopping();
  const checkLine = useCheckShoppingLine();
  const deleteLine = useDeleteShoppingLine();
  const [dialogOpen, setDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <p role="status" className="py-8 text-center text-sm text-neutral-600">
        Cargando lista…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        No se pudo cargar la lista. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const pending = data?.pending ?? [];
  const done = data?.done ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Lista de la compra</h1>

      <section aria-labelledby="shopping-pending">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 id="shopping-pending" className="text-base font-semibold text-neutral-900">
            Pendientes
          </h2>
          <span className="text-xs text-neutral-600">
            {pending.length} {pending.length === 1 ? 'producto' : 'productos'}
          </span>
        </div>

        {pending.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-4 text-sm text-neutral-600">
            No hay nada pendiente. Añade lo que falte con el botón Añadir.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
            {pending.map((line) => (
              <li key={line.id} className="flex items-center gap-3 px-3 py-2.5">
                <Checkbox
                  aria-label={line.name}
                  checked={false}
                  onCheckedChange={() => checkLine.mutate(line.id)}
                  disabled={checkLine.isPending}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-medium text-neutral-900">{line.name}</span>
                    <Badge
                      className={
                        line.source === 'recipe'
                          ? 'bg-green-100 text-green-900'
                          : 'bg-neutral-100 text-neutral-700'
                      }
                    >
                      {line.source === 'recipe' ? 'De una receta' : 'Manual'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-sm text-neutral-600">
                    {formatAmount(line.amount, line.unit)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Borrar ${line.name}`}
                  onClick={() => deleteLine.mutate(line.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="rounded-lg border border-neutral-200 bg-white px-3 py-2">
        <summary className="cursor-pointer text-sm font-semibold text-neutral-900">
          Comprados ({done.length})
        </summary>
        {done.length === 0 ? (
          <p className="py-2 text-sm text-neutral-600">Todavía no has marcado nada.</p>
        ) : (
          <ul className="divide-y divide-neutral-200 pt-1">
            {done.map((line) => (
              <li key={line.id} className="flex items-center justify-between gap-3 py-2">
                <span className="truncate text-sm text-neutral-600 line-through">
                  {line.name}
                </span>
                <span className="shrink-0 text-sm text-neutral-600">
                  {formatAmount(line.amount, line.unit)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </details>

      <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20">
        <div className="mx-auto flex max-w-md justify-end px-4">
          <Button
            className="pointer-events-auto rounded-full shadow-lg"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Añadir
          </Button>
        </div>
      </div>

      {dialogOpen ? <AddShoppingDialog onClose={() => setDialogOpen(false)} /> : null}
    </div>
  );
}
