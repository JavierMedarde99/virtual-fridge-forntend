import { describe, expect, it } from 'vitest';
import { formatAmount } from './format';

describe('formatAmount', () => {
  it('formatea 1500 g como 1,5 kg', () => {
    expect(formatAmount(1500, 'g')).toBe('1,5 kg');
  });

  it('convierte ml a litros a partir de 1000', () => {
    expect(formatAmount(2000, 'ml')).toBe('2 l');
    expect(formatAmount(750, 'ml')).toBe('750 ml');
  });

  it('mantiene gramos y unidades por debajo de 1000', () => {
    expect(formatAmount(300, 'g')).toBe('300 g');
    expect(formatAmount(2, 'ud')).toBe('2 ud');
  });

  it('usa coma decimal y recorta ceros sobrantes', () => {
    expect(formatAmount(1.5, 'ud')).toBe('1,5 ud');
    expect(formatAmount(0.25, 'g')).toBe('0,25 g');
  });
});
