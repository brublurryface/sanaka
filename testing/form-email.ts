/** Mantém as partes válidas para isolar o limite total de 254 caracteres. */
export function boundaryEmail(length: number): string {
  const prefix = `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.`;
  return prefix + 'd'.repeat(length - prefix.length);
}

export const invalidEmails = [
  'reader@localhost',
  'a@b@example.test',
  'a..b@example.com',
  'a@-example.com',
  `${'a'.repeat(65)}@example.com`,
  `a@${'b'.repeat(64)}.com`,
  boundaryEmail(255),
];
