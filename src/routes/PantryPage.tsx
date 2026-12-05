import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AmountField } from '@/components/AmountField';
import { ProductPicker } from '@/components/ProductPicker';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { PantryGroups, PantryItem } from '@/features/pantry/api';
import {
  useAddPantryItem,
  useDeletePantryItem,
  usePantry,
  useUpdatePantryItem,
} from '@/features/pantry/queries';
import { formatAmount } from '@/lib/format';
import { LOCATIONS, UNITS, type Location, type Unit } from '@/lib/units';

const SECTIONS: ReadonlyArray<{ key: keyof PantryGroups; title: string }> = [
  { key: 'fridge', title: 'Nevera' },
  { key: 'freezer', title: 'Congelador' },
  { key: 'pantry', title: 'Despensa' },
];

const EMPTY_GROUPS: PantryGroups = { fridge: [], freezer: [], pantry: [] };

function expiryInfo(expiresOn: string | null): { label: string; className: string } | null {
  if (!expiresOn) return null;
  const [year, month, day] = expiresOn.split('-').map(Number);
  if (!year || !month || !day) return null;

  const expiry = Date.UTC(year, month - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days = Math.round((expiry - today) / 86_400_000);

  if (days < 0) {
    return { label: 'Caducado', className: 'bg-red-100 text-red-800' };
  }
  if (days === 0) {
    return { label: 'Caduca hoy', className: 'bg-amber-100 text-amber-900' };
  }
  if (days <= 3) {
    return {
      label: days === 1 ? 'Caduca mañana' : `Caduca en ${days} días`,
      className: 'bg-amber-100 text-amber-900',
    };
  }
  return null;
}

interface PantryItemDialogProps {
  item?: PantryItem;
  onClose: () => void;
}

function PantryItemDialog({ item, onClose }: PantryItemDialogProps) {
  const addItem = useAddPantryItem();
  const updateItem = useUpdatePantryItem();
  const [name, setName] = useState(item?.name ?? '');
  const [amount, setAmount] = useState(item ? String(item.amount) : '');
  const [unit, setUnit] = useState<Unit>(item?.unit ?? 'g');
  const [location, setLocation] = useState<Location>(item?.location ?? 'pantry');
  const [expiresOn, setExpiresOn] = useState(item?.expiresOn ?? '');
  const [error, setError] = useState<string | null>(null);

  const pending = addItem.isPending || updateItem.isPending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const parsedAmount = Number(amount.replace(',', '.'));

    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Escribe un nombre y una cantidad mayor que cero');
      return;
    }

    const payload = {
      name: name.trim(),
      amount: parsedAmount,
      unit,
      location,
      expiresOn: expiresOn === '' ? null : expiresOn,
    };

    try {
      if (item) {
        await updateItem.mutateAsync({ id: item.id, patch: payload });
      } else {
        await addItem.mutateAsync(payload);
      }
      onClose();
    } catch {
      setError('No se pudo guardar el producto. Inténtalo de nuevo.');
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{item ? 'Editar producto' : 'Añadir producto'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="pantry-name">Nombre</Label>
            <ProductPicker id="pantry-name" value={name} onChange={setName} />
          </div>

          <AmountField
            id="pantry-amount"
            amount={amount}
            unit={unit}
            onAmountChange={setAmount}
            onUnitChange={setUnit}
          />

          <div className="space-y-1.5">
            <Label htmlFor="pantry-location">Ubicación</Label>
            <Select
              id="pantry-location"
              value={location}
              onChange={(event) => setLocation(event.target.value as Location)}
            >
              {LOCATIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pantry-expires">Caducidad (opcional)</Label>
            <Input
              id="pantry-expires"
              type="date"
              value={expiresOn}
              onChange={(event) => setExpiresOn(event.target.value)}
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          ) : null}

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={pending}>
              {pending ? 'Guardando…' : 'Guardar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PantryPage() {
  const { data, isLoading, error } = usePantry();
  const deleteItem = useDeletePantryItem();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PantryItem | undefined>(undefined);

  const groups = data ?? EMPTY_GROUPS;

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }

  function openEdit(item: PantryItem) {
    setEditing(item);
    setDialogOpen(true);
  }

  if (isLoading) {
    return (
      <p role="status" className="py-8 text-center text-sm text-neutral-600">
        Cargando nevera…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        No se pudo cargar la nevera. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Mi nevera</h1>

      {SECTIONS.map((section) => {
        const items = groups[section.key];
        return (
          <section key={section.key} aria-labelledby={`pantry-section-${section.key}`}>
            <div className="mb-2 flex items-baseline justify-between">
              <h2
                id={`pantry-section-${section.key}`}
                className="text-base font-semibold text-neutral-900"
              >
                {section.title}
              </h2>
              <span className="text-xs text-neutral-600">
                {items.length} {items.length === 1 ? 'producto' : 'productos'}
              </span>
            </div>

            {items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-4 text-sm text-neutral-600">
                Nada por aquí.
              </p>
            ) : (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {items.map((item) => {
                  const expiry = expiryInfo(item.expiresOn);
                  return (
                    <li key={item.id} className="flex items-center gap-3 px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-medium text-neutral-900">
                            {item.name}
                          </span>
                          {expiry ? (
                            <Badge className={expiry.className}>{expiry.label}</Badge>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-sm text-neutral-600">
                          {formatAmount(item.amount, item.unit)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${item.name}`}
                        onClick={() => openEdit(item)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Borrar ${item.name}`}
                        onClick={() => {
                          if (window.confirm(`¿Borrar ${item.name}?`)) {
                            deleteItem.mutate(item.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}

      <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20">
        <div className="mx-auto flex max-w-md justify-end px-4">
          <Button className="pointer-events-auto rounded-full shadow-lg" onClick={openAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Añadir
          </Button>
        </div>
      </div>

      {dialogOpen ? (
        <PantryItemDialog item={editing} onClose={() => setDialogOpen(false)} />
      ) : null}
    </div>
  );
}
