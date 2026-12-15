'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';

function Reader({ name, children }: { name: string; children: (value: string) => ReactNode }) {
  return <>{children(useSearchParams().get(name) ?? '')}</>;
}

/**
 * Passes one query parameter to `children`. Used for pages keyed by an id created at runtime
 * (contacts, requests), which a static export cannot pre-render as `[id]` routes.
 */
export function WithSearchParam({ name, children }: { name: string; children: (value: string) => ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Reader name={name}>{children}</Reader>
    </Suspense>
  );
}
