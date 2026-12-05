import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UNITS, type Unit } from '@/lib/units';

interface AmountFieldProps {
  id?: string;
  amount: string;
  unit: Unit;
  onAmountChange: (value: string) => void;
  onUnitChange: (unit: Unit) => void;
}

export function AmountField({
  id = 'amount',
  amount,
  unit,
  onAmountChange,
  onUnitChange,
}: AmountFieldProps) {
  return (
    <div className="grid grid-cols-[1fr_6rem] gap-3">
      <div className="space-y-1.5">
        <Label htmlFor={id}>Cantidad</Label>
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-unit`}>Unidad</Label>
        <select
          id={`${id}-unit`}
          value={unit}
          onChange={(event) => onUnitChange(event.target.value as Unit)}
          className="flex h-10 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1"
        >
          {UNITS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
