import type { Unit } from '@/lib/units';

const numberFormatter = new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 2,
});

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatAmount(amount: number, unit: Unit): string {
  if (unit === 'g' && amount >= 1000) {
    return `${formatNumber(amount / 1000)} kg`;
  }
  if (unit === 'ml' && amount >= 1000) {
    return `${formatNumber(amount / 1000)} l`;
  }
  return `${formatNumber(amount)} ${unit}`;
}
