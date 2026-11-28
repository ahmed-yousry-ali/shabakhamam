/**
 * Normalizes a Saudi mobile number to the international form `9665XXXXXXXX`.
 * Accepts `05XXXXXXXX`, `5XXXXXXXX`, `+966 5X...`, `00966...`, with spaces or dashes.
 * Throws on anything that is not a valid Saudi mobile number.
 */
/** The dev-only placeholder number; it must never be published. */
export const PLACEHOLDER_NUMBER = '966500000000';

export function normalizeSaudiMobile(input: string): string {
  let digits = input.replace(/[\s-]/g, '').replace(/^\+/, '');

  if (digits.startsWith('00966')) {
    digits = digits.slice(5);
  } else if (digits.startsWith('966')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (!/^5\d{8}$/.test(digits)) {
    throw new Error(`Invalid Saudi mobile number: "${input}"`);
  }

  return `966${digits}`;
}

/** Formats a Saudi mobile number for display as `+966 5X XXX XXXX`. */
export function formatSaudiDisplay(number: string): string {
  const n = normalizeSaudiMobile(number);
  return `+966 ${n.slice(3, 5)} ${n.slice(5, 8)} ${n.slice(8)}`;
}

/** Normalizes any international number (`+20 120...`, `0020...`) to bare digits; throws if not 10–15 digits. */
export function normalizeInternational(input: string): string {
  let digits = input.replace(/[\s-]/g, '').replace(/^\+/, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (!/^[1-9]\d{9,14}$/.test(digits)) {
    throw new Error(`Invalid international number: "${input}"`);
  }
  return digits;
}
