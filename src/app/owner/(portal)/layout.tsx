import type { ReactNode } from 'react';
import { PortalShell } from '@/components/layout/PortalShell';

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return <PortalShell role="owner">{children}</PortalShell>;
}
