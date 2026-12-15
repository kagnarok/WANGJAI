/** Thai national ID helpers: checksum, formatting and parsing of OCR text. Pure, no browser APIs. */
import { today } from '@/lib/format';

/** 13 digits with a valid mod-11 check digit. */
export const thaiIdOk = (d: string): boolean => {
  if (!/^\d{13}$/.test(d)) return false;
  let t = 0;
  for (let i = 0; i < 12; i++) t += +d[i] * (13 - i);
  return (11 - (t % 11)) % 10 === +d[12];
};

/** `x-xxxx-xxxxx-xx-x` from 13 digits. */
export const fmtId = (d: string): string => `${d[0]}-${d.slice(1, 5)}-${d.slice(5, 10)}-${d.slice(10, 12)}-${d[12]}`;

const TH_MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

/** `YYYY-MM-DD` to `22 มี.ค. 2500` (Buddhist era). */
export const fmtDob = (v?: string): string => {
  if (!v) return '';
  const [y, m, d] = v.split('-').map(Number);
  return `${d} ${TH_MON[m - 1]} ${y + 543}`;
};

const OCR_DIGIT: Record<string, string> = {
  O: '0',
  o: '0',
  D: '0',
  Q: '0',
  I: '1',
  l: '1',
  i: '1',
  '|': '1',
  '!': '1',
  Z: '2',
  z: '2',
  S: '5',
  s: '5',
  G: '6',
  b: '6',
  T: '7',
  B: '8',
  g: '9',
  q: '9',
};

/** First valid 13-digit ID found in OCR text (digit look-alikes are repaired), or ''. */
export function findThaiId(text: string): string {
  for (const line of String(text).split('\n')) {
    const t = line.replace(/[OoDQIli|!ZzSsGbTBgq]/g, (c) => OCR_DIGIT[c]);
    for (const run of t.match(/\d[\d -]*\d/g) || []) {
      const d = run.replace(/[ -]/g, '');
      if (d.length === 13 && thaiIdOk(d)) return d;
      for (const m of run.matchAll(/(?:^|[ -])(\d)[ -]?(\d{4})[ -]?(\d{5})[ -]?(\d{2})[ -]?(\d)(?=[ -]|$)/g)) {
        const x = m.slice(1).join('');
        if (thaiIdOk(x)) return x;
      }
    }
  }
  return '';
}

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Levenshtein distance. */
export const lev = (a: string, b: string): number => {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = t;
    }
  }
  return d[b.length];
};

/** English month token as read by OCR ("Mar.", "0ct", "Ju1") to 0-11; one wrong letter is accepted only if it points to a single month. */
export function monIdx(tok: string): number {
  const t = tok
    .toLowerCase()
    .replace(/rn/g, 'm')
    .replace(/0/g, 'o')
    .replace(/[1|!]/g, 'l')
    .replace(/5/g, 's')
    .slice(0, 3);
  if (!/^[a-z]{3}$/.test(t)) return -1;
  const i = MON.indexOf(t);
  if (i >= 0) return i;
  const c = MON.filter((m) => [...m].filter((ch, j) => ch !== t[j]).length === 1);
  return c.length === 1 ? MON.indexOf(c[0]) : -1;
}

/**
 * Birth date from the English line "Date of Birth 22 Mar. 1957" to "1957-03-22".
 * Issue and expiry dates share the format, so outside the birth-date band a date counts only after the "Birth" label.
 * Inside the band the Thai line gives the Buddhist-era year; if readable and different, nothing is filled.
 */
export function findDob(text: string, band: boolean): string {
  const num = (s: string) =>
    s
      .replace(/[Oo]/g, '0')
      .replace(/[Il|!]/g, '1')
      .replace(/S/g, '5')
      .replace(/B/g, '8');
  const now = today();
  const all: { iso: string; y: number; lab: boolean }[] = [];
  for (const line of String(text).split('\n')) {
    const lw = [...line.matchAll(/[A-Za-z1|!]{4,6}/g)].find(
      (w) => lev(w[0].toLowerCase().replace(/[1|!]/g, 'i'), 'birth') <= 1,
    );
    const labEnd = lw ? lw.index + lw[0].length : -1;
    for (const m of line.matchAll(
      /(?:^|[^0-9])([0-3OoIl|]?[0-9OoIlSB|])\s*([A-Za-z0][A-Za-z0-9|!]{2,5})\s*[.,:;]?\s*([12Il|][0-9OoIlSB|]{3})(?![0-9])/g,
    )) {
      const d = +num(m[1]);
      const mo = monIdx(m[2]);
      const y = +num(m[3]);
      if (mo < 0 || !(d >= 1 && d <= 31) || y < 1900) continue;
      const iso = `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (new Date(iso + 'T00:00:00Z').getUTCDate() !== d || iso > now) continue;
      all.push({ iso, y, lab: labEnd >= 0 && (m.index ?? 0) >= labEnd - 1 });
    }
  }
  const pick = all.find((c) => c.lab) || (band ? all[0] : null);
  if (!pick) return '';
  if (band) {
    const be = [...String(text).matchAll(/(?:^|[^0-9])(2[45][0-9]{2})(?![0-9])/g)].map((m) => +m[1]);
    if (be.length && !be.includes(pick.y + 543)) return '';
  }
  return pick.iso;
}
