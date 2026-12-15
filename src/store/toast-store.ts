import { create } from 'zustand';

export type ToastKind = '' | 'ok' | 'bad';

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastStore {
  items: ToastItem[];
  push: (message: string, kind?: ToastKind) => void;
  dismiss: (id: number) => void;
}

const TOAST_MS = 3600;
let nextId = 1;

export const useToastStore = create<ToastStore>((set, get) => ({
  items: [],
  push(message, kind = '') {
    const id = nextId++;
    set((s) => ({ items: [...s.items, { id, message, kind }] }));
    setTimeout(() => get().dismiss(id), TOAST_MS);
  },
  dismiss(id) {
    set((s) => ({ items: s.items.filter((t) => t.id !== id) }));
  },
}));

/** Show a toast from anywhere (components, store actions). */
export const toast = (message: string, kind: ToastKind = ''): void => useToastStore.getState().push(message, kind);
