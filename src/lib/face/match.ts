import { FA_MATCH, FA_MAX } from './constants';

export const faDist = (a: number[], b: number[]): number => {
  let t = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    t += d * d;
  }
  return Math.sqrt(t);
};

export interface MatchResult {
  pass: boolean;
  /** Set when not passed. */
  error?: 'ยืนยันไม่แน่ใจ' | 'ใบหน้าไม่ตรง';
  min: number;
  max: number;
}

/** Every probe's min distance to the template must be < FA_MAX and the best < FA_MATCH. */
export function matchFace(probes: number[][], template: number[][]): MatchResult {
  const ds = probes.map((d) => Math.min(...template.map((t) => faDist(d, t))));
  const min = Math.min(...ds);
  const max = Math.max(...ds);
  if (min < FA_MATCH && max < FA_MAX) return { pass: true, min, max };
  return { pass: false, min, max, error: max < FA_MAX + 0.1 ? 'ยืนยันไม่แน่ใจ' : 'ใบหน้าไม่ตรง' };
}
