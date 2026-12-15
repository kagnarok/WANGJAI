import type { Ctx } from '@/types/schema';

/** Reads a dotted path (`items.0.name`) from a record. */
export const getPath = (o: Ctx, p: string): unknown =>
  p.split('.').reduce<unknown>((a, k) => (a == null ? undefined : (a as Ctx)[k]), o);

/** Writes a dotted path, creating arrays for numeric segments and objects otherwise. */
export const setPath = (o: Ctx, p: string, v: unknown): void => {
  const ks = p.split('.');
  let a: Ctx = o;
  for (let i = 0; i < ks.length - 1; i++) {
    if (a[ks[i]] == null) a[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[ks[i]];
  }
  a[ks[ks.length - 1]] = v;
};
