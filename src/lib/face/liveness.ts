import { FL_CENTER, FL_LBL, FL_TURN, type Challenge } from './constants';

export interface LivenessState {
  i: number;
  hold: number;
  closed: number;
  steps: Challenge[];
}
/** n faces, w face width, cx face centre x, blink 0..1, yaw nose offset / face width (+ = subject's left). */
export interface FaceFeatures {
  n: number;
  w: number;
  cx: number;
  blink: number;
  yaw: number;
}
interface Pt {
  x: number;
}
export interface LandmarkResult {
  faceLandmarks?: Pt[][];
  faceBlendshapes?: { categories: { categoryName: string; score: number }[] }[];
}

export const newLivenessState = (steps: Challenge[]): LivenessState => ({ i: 0, hold: 0, closed: 0, steps });

/** One frame in, next state and hint out (mutates `st`). */
export function flStep(st: LivenessState, f: FaceFeatures): string {
  if (f.n === 0) return 'ไม่พบใบหน้า กรุณาให้ใบหน้าอยู่ในกรอบ';
  if (f.n > 1) return 'พบมากกว่า 1 ใบหน้า กรุณาให้เหลือคนเดียว';
  if (f.w < 0.28) return 'ขยับเข้าใกล้กล้องอีกนิด';
  if (f.w > 0.85) return 'ถอยห่างจากกล้องอีกนิด';
  if (Math.abs(f.cx - 0.5) > 0.22) return 'ให้ใบหน้าอยู่กลางกรอบ';
  const c = st.steps[st.i];
  if (c === 'blink') {
    if (Math.abs(f.yaw) > FL_CENTER && !st.closed) return 'มองกล้องตรง ๆ แล้วกะพริบตา 1 ครั้ง';
    if (f.blink > 0.5) st.closed = 1;
    else if (st.closed && f.blink < 0.4) {
      st.closed = 0;
      st.i++;
      st.hold = 0;
    }
  } else if (c === 'left') {
    st.hold = f.yaw > FL_TURN ? st.hold + 1 : 0;
    if (st.hold >= 3) {
      st.i++;
      st.hold = 0;
    }
  } else if (c === 'right') {
    st.hold = f.yaw < -FL_TURN ? st.hold + 1 : 0;
    if (st.hold >= 3) {
      st.i++;
      st.hold = 0;
    }
  }
  return FL_LBL[st.steps[st.i]] || '';
}

export function flFeatures(res: LandmarkResult): FaceFeatures | { n: number } {
  const n = (res.faceLandmarks || []).length;
  if (n !== 1) return { n };
  const L = res.faceLandmarks![0];
  const bs: Record<string, number> = {};
  ((res.faceBlendshapes || [])[0]?.categories || []).forEach((c) => (bs[c.categoryName] = c.score));
  const a = L[234];
  const b = L[454];
  const w = Math.abs(b.x - a.x) || 1e-6;
  return {
    n,
    w,
    cx: (a.x + b.x) / 2,
    blink: ((bs.eyeBlinkLeft || 0) + (bs.eyeBlinkRight || 0)) / 2,
    yaw: (L[1].x - (a.x + b.x) / 2) / w,
  };
}
