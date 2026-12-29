export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function maskApiKey(prefix: string, visibleTail = 4): string {
  const safePrefix = prefix.slice(0, 12);
  const stars = '*'.repeat(Math.max(4, visibleTail));
  return `${safePrefix}${stars}`;
}
