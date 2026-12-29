const DURATION_MULTIPLIERS_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export function parseDurationToMs(input: string | undefined, fallbackMs: number): number {
  if (!input) {
    return fallbackMs;
  }
  const match = /^(\d+)\s*([smhd])$/i.exec(input.trim());
  if (!match) {
    return fallbackMs;
  }
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  return amount * (DURATION_MULTIPLIERS_MS[unit] ?? 1000);
}
