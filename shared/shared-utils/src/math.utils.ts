export function calculateUptimePercentage(
  upChecks: number,
  totalChecks: number,
  precision = 2,
): number {
  if (totalChecks <= 0) {
    return 100;
  }
  const ratio = (upChecks / totalChecks) * 100;
  return Number(ratio.toFixed(precision));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
