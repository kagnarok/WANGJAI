'use client';

import { createContext, useContext, useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useOverlay } from '@/components/overlays/OverlayProvider';

interface GuardState {
  /** True while a form has unsaved edits. */
  dirty: MutableRefObject<boolean>;
  /** Number of in-app pushes since the last root navigation (decides whether `back` can use history). */
  depth: MutableRefObject<number>;
}

const GuardContext = createContext<GuardState | null>(null);

export function NavigationGuardProvider({ children }: { children: ReactNode }) {
  const dirty = useRef(false);
  const depth = useRef(0);
  const value = useMemo(() => ({ dirty, depth }), []);
  return <GuardContext.Provider value={value}>{children}</GuardContext.Provider>;
}

const useGuard = (): GuardState => {
  const g = useContext(GuardContext);
  if (!g) throw new Error('Missing <NavigationGuardProvider>');
  return g;
};

/** Forms call this with their dirty flag so navigation can warn before discarding edits. */
export function useUnsavedChangesGuard(dirty: boolean): void {
  const g = useGuard();
  useEffect(() => {
    g.dirty.current = dirty;
    return () => {
      g.dirty.current = false;
    };
  }, [dirty, g]);
}

/** True when the current screen was opened from another screen (not via a menu or a direct URL). */
export function useCanGoBack(): boolean {
  return useGuard().depth.current > 0;
}

/** Navigation helpers that ask for confirmation when the current form has unsaved edits. */
export function useAppNavigation() {
  const router = useRouter();
  const g = useGuard();
  const { confirm } = useOverlay();

  return useMemo(() => {
    const guarded = (action: () => void) => {
      if (!g.dirty.current) return action();
      confirm({
        title: 'ทิ้งการแก้ไข?',
        body: 'การเปลี่ยนแปลงที่ยังไม่บันทึกจะหายไป',
        confirmLabel: 'ทิ้งการแก้ไข',
        tone: 'red',
        onConfirm: () => {
          g.dirty.current = false;
          action();
        },
      });
    };
    const goBack = (fallback: string) => {
      if (g.depth.current > 0) {
        g.depth.current--;
        router.back();
      } else router.push(fallback);
    };
    return {
      /** Open a screen on top of the current one. */
      push: (href: string) =>
        guarded(() => {
          g.depth.current++;
          router.push(href);
        }),
      /** Jump to a top-level screen (menu, tab) and reset the back history. */
      root: (href: string) =>
        guarded(() => {
          g.depth.current = 0;
          router.push(href);
        }),
      /** Go back, or to `fallback` when the screen was opened directly. */
      back: (fallback: string) => guarded(() => goBack(fallback)),
      /** Go back without the unsaved-changes prompt (after a successful save). */
      backAfterSave: (fallback: string) => {
        g.dirty.current = false;
        goBack(fallback);
      },
      /** Navigate without prompting and reset history (role switch, reset, sign-in). */
      reset: (href: string) => {
        g.dirty.current = false;
        g.depth.current = 0;
        router.push(href);
      },
    };
  }, [router, g, confirm]);
}
