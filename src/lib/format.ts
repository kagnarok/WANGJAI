const DAY_MS = 864e5;
const HOUR_MS = 36e5;

/** ISO timestamp `d` days and `h` hours before now. */
export const ago = (d: number, h = 0): string => new Date(Date.now() - d * DAY_MS - h * HOUR_MS).toISOString();

export const nowIso = (): string => new Date().toISOString();

export const formatDateTime = (d: string): string =>
  new Date(d).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

/** Formats a `YYYY-MM-DD` string without timezone shifts. */
export const formatDate = (d?: string): string => {
  if (!d) return '';
  const [y, m, dd] = String(d).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Today as `YYYY-MM-DD` in local time. */
export const today = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Baht amount with up to two decimals, e.g. `152,340.75`. */
export const formatBaht = (n: number): string =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const uid = (): string => Math.random().toString(36).slice(2, 9);

export const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o)) as T;

export const initials = (name?: string): string =>
  String(name || '?')
    .replace(/^คุณ/, '')
    .trim()
    .slice(0, 1);
