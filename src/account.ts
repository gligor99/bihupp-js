/**
 * Checks whether `value` is a valid Bosnia and Herzegovina transaction
 * account number: exactly 16 digits whose ISO 7064 MOD 97-10 check digits
 * (the last two digits) are correct, i.e. the whole number mod 97 equals 1.
 *
 * @example
 * isValidBihAccount("1990440001200279"); // true
 * isValidBihAccount("1990440001200278"); // false (wrong check digits)
 */
export function isValidBihAccount(value: string): boolean {
  if (!/^\d{16}$/.test(value)) return false;

  let remainder = 0;
  for (let i = 0; i < value.length; i++) {
    remainder = (remainder * 10 + (value.charCodeAt(i) - 48)) % 97;
  }
  return remainder === 1;
}
