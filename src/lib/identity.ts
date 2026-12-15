import type { IdType } from '@/types/domain';

export const normalizeId = (v?: string): string =>
  String(v || '')
    .replace(/[\s-]/g, '')
    .toUpperCase();

export const maskId = (type: IdType | string | undefined, v?: string): string => {
  const n = normalizeId(v);
  return type === 'Passport'
    ? n.slice(0, 2) + 'xxxx' + n.slice(-3)
    : n.replace(/^(\d)(\d{4})\d{5}(\d{2})(\d)$/, '$1-$2-xxxxx-$3-$4');
};

export const maskPhone = (phone: string): string => phone.replace(/\d(?=\d{4})/g, 'x');

/** Rejects trivially guessable PINs (repeated digits, ascending or descending runs). */
export const isWeakPin = (pin: string): boolean =>
  /^(\d)\1{5}$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin);
