// La tasa se escribe con coma decimal (por ejemplo, "949,22260000").
const EXCHANGE_RATE_PATTERN = /^\d+(?:,\d+)?$/;

// Los montos siempre se manejan como céntimos enteros para no arrastrar errores de coma flotante.
function validateCents(cents: number): void {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new Error('El monto debe ser un número entero de céntimos no negativo.');
  }
}

function formatCents(cents: number): string {
  validateCents(cents);
  const wholePart = Math.floor(cents / 100);
  const decimalPart = String(cents % 100).padStart(2, '0');
  // Separador de miles con punto y decimal con coma, como se escribe en Venezuela.
  const wholeWithThousands = String(wholePart).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${wholeWithThousands},${decimalPart}`;
}

export function parseExchangeRateToCents(input: string): number {
  const normalized = input.trim();
  if (!EXCHANGE_RATE_PATTERN.test(normalized)) {
    throw new Error(
      'La tasa del dólar no es válida. Escríbela solo con números y coma para los decimales.',
    );
  }

  const [wholePart, decimalPart = ''] = normalized.split(',');
  const wholeCents = Number(wholePart) * 100;
  const firstTwoDecimals = Number((decimalPart + '00').slice(0, 2));
  const hasExtraNonZero = /[1-9]/.test(decimalPart.slice(2));
  const cents = wholeCents + firstTwoDecimals + (hasExtraNonZero ? 1 : 0);

  if (!Number.isSafeInteger(cents)) {
    throw new Error('La tasa del dólar es demasiado grande.');
  }
  if (cents <= 0) {
    throw new Error('La tasa del dólar debe ser mayor que cero.');
  }

  return cents;
}

export function calculateTotalBsCents(
  totalUsdCents: number,
  exchangeRateBsPerUsdCents: number,
): number {
  if (!Number.isSafeInteger(totalUsdCents) || totalUsdCents < 0) {
    throw new Error('El total en dólares debe ser un número entero de céntimos no negativo.');
  }
  if (!Number.isSafeInteger(exchangeRateBsPerUsdCents) || exchangeRateBsPerUsdCents <= 0) {
    throw new Error('La tasa del dólar debe ser un número entero de céntimos mayor que cero.');
  }

  const product = totalUsdCents * exchangeRateBsPerUsdCents;
  if (!Number.isSafeInteger(product)) {
    throw new Error('El total en bolívares es demasiado grande.');
  }

  return Math.ceil(product / 100);
}

export function formatUsdCents(cents: number): string {
  return `$${formatCents(cents)}`;
}

export function formatBsCents(cents: number): string {
  return `Bs ${formatCents(cents)}`;
}
