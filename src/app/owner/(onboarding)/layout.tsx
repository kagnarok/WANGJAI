import type { ReactNode } from 'react';
import { OnboardingShell } from '@/components/layout/OnboardingShell';

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return <OnboardingShell>{children}</OnboardingShell>;
}
