'use client';

import { Icon } from '@/components/ui/Icon';
import { useAppNavigation } from '@/components/layout/NavigationGuard';

const STEPS = [1, 2, 3, 4];

export function Stepper({ current }: { current: number }) {
  return (
    <div className="steps">
      {STEPS.map((i) => (
        <span key={i} style={{ display: 'contents' }}>
          <span className={`num ${i < current ? 'dn' : i === current ? 'on' : ''}`.trim()}>
            {i < current ? <Icon name="check" size={16} /> : i}
          </span>
          {i < STEPS.length && <i />}
        </span>
      ))}
    </div>
  );
}

interface OnboardingTopProps {
  title: string;
  /** Registration step (1-4). Omit to hide the stepper. */
  step?: number;
  backHref: string;
}

export function OnboardingTop({ title, step, backHref }: OnboardingTopProps) {
  const nav = useAppNavigation();
  return (
    <header className="ob-head">
      <div className="top">
        <button className="wback" aria-label="ย้อนกลับ" onClick={() => nav.back(backHref)}>
          <Icon name="back" size={24} />
        </button>
        <h2>{title}</h2>
      </div>
      {step ? <Stepper current={step} /> : null}
    </header>
  );
}
