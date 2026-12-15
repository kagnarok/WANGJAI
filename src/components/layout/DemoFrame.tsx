'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { OverlayHost, OverlayProvider } from '@/components/overlays/OverlayProvider';
import { installSimBridge } from '@/lib/sim-bridge';
import { useDemoStore } from '@/store/demo-store';
import type { ViewMode } from '@/types/domain';
import { DemoBar } from './DemoBar';
import { NavigationGuardProvider } from './NavigationGuard';

export const VIEW_STORAGE_KEY = 'wj-view';

const subscribe = () => () => {};
/** False during server render and hydration, true afterwards (demo data uses `Date.now()`, so it is client-only). */
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

/** Top bar + stage + phone frame that every screen renders inside. */
export function DemoFrame({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  const view = useDemoStore((s) => s.view);
  const setView = useDemoStore((s) => s.setView);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_STORAGE_KEY);
      if (saved === 'web' || saved === 'mob') setView(saved as ViewMode);
    } catch {
      /* storage unavailable */
    }
  }, [setView]);
  const router = useRouter();
  useEffect(() => installSimBridge(router.push), [router]);

  return (
    <NavigationGuardProvider>
      <OverlayProvider>
        <DemoBar />
        <div className={`stage ${view === 'mob' ? 'mob' : ''}`.trim()}>
          <div className="app">
            {isClient && children}
            <OverlayHost />
          </div>
        </div>
      </OverlayProvider>
    </NavigationGuardProvider>
  );
}
