import type { Ctx, FieldDef } from '@/types/schema';
import { today } from './format';

export const isVisible = (f: FieldDef, ctx?: Ctx): boolean => !f.show || f.show(ctx || {});

/** A field with a real key (excludes groups and notes). */
const isInput = (f: FieldDef): f is FieldDef & { k: string } => !!f.k;

export const isFilled = (v: unknown): boolean => {
  if (Array.isArray(v)) return v.length > 0;
  if (v && typeof v === 'object') return !!(v as { name?: string }).name;
  return v !== undefined && v !== null && String(v).trim() !== '';
};

/** Paths of required visible fields that are still empty. */
export function missingPaths(fields: FieldDef[], ctx: Ctx | undefined, prefix = '', out: string[] = []): string[] {
  const c = ctx || {};
  fields.forEach((f) => {
    if (!isInput(f) || !isVisible(f, c)) return;
    const p = prefix ? `${prefix}.${f.k}` : f.k;
    const v = c[f.k];
    if (f.t === 'list') (v || []).forEach((it: Ctx, i: number) => missingPaths(f.fields || [], it, `${p}.${i}`, out));
    else if (f.req && !isFilled(v)) out.push(p);
  });
  return out;
}

/** Percentage of visible fields that are filled. */
export function fillPercent(fields: FieldDef[], ctx: Ctx | undefined): number {
  const c = ctx || {};
  let total = 0;
  let done = 0;
  fields.forEach((f) => {
    if (!isInput(f) || !isVisible(f, c)) return;
    total++;
    if (isFilled(c[f.k])) done++;
  });
  return total ? Math.round((done / total) * 100) : 0;
}

const SECRET = /(\bpin\b|\bcvv\b|\botp\b|password|รหัสผ่าน|รหัส\s*atm)/i;

/** Format errors keyed by field path. Rejects secrets, bad phone/email/ID/account/date/number values. */
export function formatErrors(
  fields: FieldDef[],
  ctx: Ctx | undefined,
  prefix = '',
  out: Record<string, string> = {},
): Record<string, string> {
  const c = ctx || {};
  fields.forEach((f) => {
    if (!isInput(f) || !isVisible(f, c)) return;
    const p = prefix ? `${prefix}.${f.k}` : f.k;
    const v = c[f.k];
    if (f.t === 'list') {
      (v || []).forEach((it: Ctx, i: number) => formatErrors(f.fields || [], it, `${p}.${i}`, out));
      return;
    }
    if (typeof v !== 'string' || !v.trim()) return;
    if (SECRET.test(v)) out[p] = 'ห้ามบันทึก PIN, Password, CVV, OTP หรือรหัสเข้าบัญชี';
    else if (f.t === 'tel' && !/^0\d{8,9}$/.test(v.replace(/[\s-]/g, '')))
      out[p] = 'รูปแบบเบอร์โทรไม่ถูกต้อง (ตัวเลข 9–10 หลัก ขึ้นต้นด้วย 0)';
    else if (f.t === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) out[p] = 'รูปแบบอีเมลไม่ถูกต้อง';
    else if (f.idn && c.idType === 'บัตรประชาชน' && !/^\d{13}$/.test(v.replace(/[\s-]/g, '')))
      out[p] = 'เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก';
    else if (f.idn && c.idType === 'Passport' && !/^[A-Za-z0-9]{6,9}$/.test(v.replace(/\s/g, '')))
      out[p] = 'เลข Passport ต้องเป็นตัวอักษร/ตัวเลข 6–9 ตัว';
    else if (f.acc && !/^[0-9-]{6,20}$/.test(v)) out[p] = 'เลขบัญชีใช้ได้เฉพาะตัวเลขและขีด';
    else if (f.past && f.t === 'date' && v > today()) out[p] = 'วันที่ต้องไม่เกินวันนี้';
    else if (f.t === 'number' && (isNaN(+v) || +v < 0)) out[p] = 'กรอกเป็นตัวเลขที่ไม่ติดลบ';
  });
  return out;
}

/** Labels of the top-level fields whose values differ between `a` and `b`. */
export const changedLabels = (fields: FieldDef[], a: Ctx | undefined, b: Ctx | undefined): string[] =>
  fields
    .filter((f) => f.k && JSON.stringify(a?.[f.k] ?? null) !== JSON.stringify(b?.[f.k] ?? null))
    .map((f) => f.l || '');

export const isValidPhone = (v: string): boolean => /^0\d{8,9}$/.test(v.replace(/[\s-]/g, ''));
export const isValidEmail = (v: string): boolean => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
