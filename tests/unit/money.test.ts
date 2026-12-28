import { describe, expect, it } from 'vitest';
import {
  calculateTotalBsCents,
  formatBsCents,
  formatUsdCents,
  parseExchangeRateToCents,
} from '@/lib/money';

describe('parseExchangeRateToCents', () => {
  it('redondea hacia arriba la tasa con muchos decimales', () => {
    expect(parseExchangeRateToCents('949,22260000')).toBe(94923);
  });

  it('no suma céntimos si la tasa ya tiene dos decimales o menos', () => {
    expect(parseExchangeRateToCents('949,22')).toBe(94922);
    expect(parseExchangeRateToCents('949,22000000')).toBe(94922);
    expect(parseExchangeRateToCents('949,2')).toBe(94920);
    expect(parseExchangeRateToCents('949')).toBe(94900);
  });

  it('sube un céntimo si hay cualquier decimal después de los dos primeros', () => {
    expect(parseExchangeRateToCents('949,22000001')).toBe(94923);
    expect(parseExchangeRateToCents('0,01')).toBe(1);
    expect(parseExchangeRateToCents('0,001')).toBe(1);
  });

  it('ignora los espacios al inicio y al final', () => {
    expect(parseExchangeRateToCents('  949,22260000  ')).toBe(94923);
  });

  it('rechaza tasas con formato inválido con un mensaje claro', () => {
    const message = 'La tasa del dólar no es válida';
    expect(() => parseExchangeRateToCents('')).toThrow(message);
    expect(() => parseExchangeRateToCents('abc')).toThrow(message);
    expect(() => parseExchangeRateToCents('949.22')).toThrow(message);
    expect(() => parseExchangeRateToCents('949,2,3')).toThrow(message);
    expect(() => parseExchangeRateToCents('-949,22')).toThrow(message);
    expect(() => parseExchangeRateToCents('949,')).toThrow(message);
  });

  it('exige una tasa mayor que cero', () => {
    expect(() => parseExchangeRateToCents('0')).toThrow(
      'La tasa del dólar debe ser mayor que cero.',
    );
    expect(() => parseExchangeRateToCents('0,00')).toThrow(
      'La tasa del dólar debe ser mayor que cero.',
    );
  });

  it('rechaza una tasa demasiado grande', () => {
    expect(() => parseExchangeRateToCents('99999999999999999999')).toThrow(
      'La tasa del dólar es demasiado grande.',
    );
  });
});

describe('calculateTotalBsCents', () => {
  it('calcula el total en Bs hacia arriba con la tasa guardada', () => {
    expect(calculateTotalBsCents(550, 94923)).toBe(522077);
  });

  it('no redondea de más cuando el resultado es exacto', () => {
    expect(calculateTotalBsCents(100, 94923)).toBe(94923);
    expect(calculateTotalBsCents(200, 94923)).toBe(189846);
  });

  it('sube un céntimo cuando el resultado tiene fracción', () => {
    expect(calculateTotalBsCents(1, 94923)).toBe(950);
    expect(calculateTotalBsCents(1, 1)).toBe(1);
  });

  it('devuelve cero si el total en dólares es cero', () => {
    expect(calculateTotalBsCents(0, 94923)).toBe(0);
  });

  it('rechaza un total en dólares inválido', () => {
    const message = 'El total en dólares debe ser un número entero de céntimos no negativo.';
    expect(() => calculateTotalBsCents(-1, 94923)).toThrow(message);
    expect(() => calculateTotalBsCents(5.5, 94923)).toThrow(message);
  });

  it('rechaza una tasa inválida', () => {
    const message = 'La tasa del dólar debe ser un número entero de céntimos mayor que cero.';
    expect(() => calculateTotalBsCents(550, 0)).toThrow(message);
    expect(() => calculateTotalBsCents(550, -94923)).toThrow(message);
    expect(() => calculateTotalBsCents(550, 949.23)).toThrow(message);
  });

  it('rechaza un total en Bs demasiado grande', () => {
    expect(() => calculateTotalBsCents(Number.MAX_SAFE_INTEGER, 94923)).toThrow(
      'El total en bolívares es demasiado grande.',
    );
  });
});

describe('formatUsdCents', () => {
  it('formatea dólares con coma decimal y punto de miles', () => {
    expect(formatUsdCents(550)).toBe('$5,50');
    expect(formatUsdCents(123456)).toBe('$1.234,56');
    expect(formatUsdCents(5)).toBe('$0,05');
    expect(formatUsdCents(0)).toBe('$0,00');
  });

  it('rechaza montos inválidos', () => {
    const message = 'El monto debe ser un número entero de céntimos no negativo.';
    expect(() => formatUsdCents(-1)).toThrow(message);
    expect(() => formatUsdCents(5.5)).toThrow(message);
  });
});

describe('formatBsCents', () => {
  it('formatea bolívares con coma decimal y punto de miles', () => {
    expect(formatBsCents(522077)).toBe('Bs 5.220,77');
    expect(formatBsCents(5208)).toBe('Bs 52,08');
    expect(formatBsCents(100000000)).toBe('Bs 1.000.000,00');
    expect(formatBsCents(0)).toBe('Bs 0,00');
  });

  it('rechaza montos inválidos', () => {
    const message = 'El monto debe ser un número entero de céntimos no negativo.';
    expect(() => formatBsCents(-1)).toThrow(message);
    expect(() => formatBsCents(5.5)).toThrow(message);
  });
});
