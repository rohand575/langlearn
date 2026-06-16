// Forgiving answer comparison for typed exercises.
export function normalize(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:"'»«]+$/g, '')
    .replace(/^[.!?,;:"'»«]+/g, '')
    .replace(/\s+/g, ' ');
}

export function matchesAny(input: string, accepted: string[]): boolean {
  const n = normalize(input);
  return accepted.some((a) => normalize(a) === n);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
