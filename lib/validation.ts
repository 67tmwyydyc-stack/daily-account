
export function normalizeEmail(email: string): string {
  return email.trim();
}

export function isValidEmail(email: string): boolean {
  const value = normalizeEmail(email);

  if (value.length === 0 || value.length > 254) {
    return false;
  }

  const emailPattern =
    /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

  const localPart = value.split("@")[0];

  if (localPart.length > 64) {
    return false;
  }

  return emailPattern.test(value);
}
