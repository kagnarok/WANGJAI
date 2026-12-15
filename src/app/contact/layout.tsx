import type { ReactNode } from 'react';
import { PortalShell } from '@/components/layout/PortalShell';

export default function ContactLayout({ children }: { children: ReactNode }) {
  return <PortalShell role="contact">{children}</PortalShell>;
}
