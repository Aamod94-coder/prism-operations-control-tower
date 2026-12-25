export function dateValue(s: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('Invalid date');
  const n = Date.parse(s + 'T00:00:00Z');
  if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 10) !== s) throw new Error('Invalid date');
  return n;
}
const DAY = 86400000;
const weekday = (n: number) => { const d = new Date(n).getUTCDay(); return d !== 0 && d !== 6; };
export function nonnegative(n: number): number {
  if (!Number.isFinite(n) || n < 0 || n > 1e9) throw new Error('Expected finite nonnegative number within range');
  return n;
}
export function workingDays(start: string, end: string): number {
  const a = dateValue(start), b = dateValue(end);
  if (b < a) return 0;
  const weeks = Math.floor((b - a + DAY) / (7 * DAY));
  let count = weeks * 5;
  for (let n = a + weeks * 7 * DAY; n <= b; n += DAY) if (weekday(n)) count++;
  return count;
}
export function forecast(work: number, capacity: number, reference: string, due: string) {
  nonnegative(work); nonnegative(capacity);
  const start = dateValue(reference), deadline = dateValue(due);
  if (work === 0) return { days: 0, finish: null, delay: 0 };
  if (capacity === 0) return { days: null, finish: null, delay: null };
  const ratio = work / capacity;
  const nearest = Math.round(ratio);
  const days = Math.max(1, Math.abs(ratio-nearest) <= 4*Number.EPSILON*Math.max(1,ratio) ? nearest : Math.ceil(ratio));
  if (days > 100000) return { days: null, finish: null, delay: null };
  let n = start, remaining = days;
  while (remaining > 0) { if (weekday(n)) remaining--; if (remaining > 0) n += DAY; }
  const finish = new Date(n).toISOString().slice(0, 10);
  const delay = n <= deadline ? 0 : workingDays(new Date(deadline + DAY).toISOString().slice(0,10), finish);
  return { days, finish, delay };
}
