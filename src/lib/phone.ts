/**
 * Normalizes a Saudi mobile number to the international form `9665XXXXXXXX`.
 * Accepts `05XXXXXXXX`, `5XXXXXXXX`, `+966 5X...`, `00966...`, with spaces or dashes.
 * Throws on anything that is not a valid Saudi mobile number.
 */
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
