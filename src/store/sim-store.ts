import { create } from 'zustand';

export type PassFail = 'pass' | 'fail';

/**
 * Results forced from outside the UI (the `window.__wangjai` test hook).
 * `null` means "use the on-screen choice", which is the normal demo behaviour.
 */
export interface SimOverrides {
  /** DOPA check on registration step 2. */
  dopa: PassFail | null;
  /** Face Enrollment on registration. */
  faceEnroll: PassFail | null;
  /** Face Recognition + Liveness before every save. */
  face: PassFail | null;
}

interface SimStore extends SimOverrides {
  setOverride: <K extends keyof SimOverrides>(key: K, value: SimOverrides[K]) => void;
  clearOverrides: () => void;
}

const none: SimOverrides = { dopa: null, faceEnroll: null, face: null };

export const useSimStore = create<SimStore>()((set) => ({
  ...none,
  setOverride: (key, value) => set({ [key]: value } as Partial<SimOverrides>),
  clearOverrides: () => set(none),
}));
