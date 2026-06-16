// Date helpers. The server runs locally alongside the desktop app, so the
// machine's local date is used as the user's "day".

export function dayStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDay(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(s: string, n: number): string {
  const d = parseDay(s);
  d.setDate(d.getDate() + n);
  return dayStr(d);
}

export function daysBetween(a: string, b: string): number {
  const da = parseDay(a).getTime();
  const db = parseDay(b).getTime();
  return Math.round((db - da) / 86400000);
}

// Monday of the week containing the given day (ISO week start).
export function mondayOf(s: string = dayStr()): string {
  const d = parseDay(s);
  const dow = (d.getDay() + 6) % 7; // 0 = Monday
  d.setDate(d.getDate() - dow);
  return dayStr(d);
}
