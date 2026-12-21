import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { searchProducts } from '@/features/pantry/api';

interface ProductPickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function ProductPicker({ id, value, onChange }: ProductPickerProps) {
  const [focused, setFocused] = useState(false);
  const query = useQuery({
    queryKey: ['products', value],
    queryFn: () => searchProducts(value),
    enabled: value.trim().length >= 2,
    staleTime: 60_000,
  });

  const suggestions = query.data ?? [];
  const showSuggestions = focused && value.trim().length >= 2 && suggestions.length > 0;

  return (
    <div className="relative">
      <Input
        id={id}
        value={value}
        autoComplete="off"
        placeholder="Ej. Leche"
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          window.setTimeout(() => setFocused(false), 150);
        }}
      />
      {showSuggestions ? (
        <ul className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-neutral-200 bg-white shadow-lg">
          {suggestions.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-neutral-100"
                onClick={() => {
                  onChange(product.name);
                  setFocused(false);
                }}
              >
                {product.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
