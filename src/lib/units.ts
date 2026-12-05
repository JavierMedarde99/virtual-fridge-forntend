export type Unit = 'g' | 'ml' | 'ud';

export type Location = 'fridge' | 'freezer' | 'pantry';

export const UNITS: ReadonlyArray<{ value: Unit; label: string }> = [
  { value: 'g', label: 'g' },
  { value: 'ml', label: 'ml' },
  { value: 'ud', label: 'ud' },
];

export const LOCATIONS: ReadonlyArray<{ value: Location; label: string }> = [
  { value: 'fridge', label: 'Nevera' },
  { value: 'freezer', label: 'Congelador' },
  { value: 'pantry', label: 'Despensa' },
];
