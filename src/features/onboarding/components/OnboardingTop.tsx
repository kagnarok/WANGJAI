'use client';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';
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
  title?: string;
  /** Registration step (1-4). Omit to hide the stepper. */
  step?: number;
  /** Hero icon on the sheet edge (screens 03–06). The title then moves into the sheet. */
  icon?: IconName;
  /** Omit to hide the back button (screen 07). */
  backHref?: string;
}
export function OnboardingTop({ title, step, icon, backHref }: OnboardingTopProps) {
  const nav = useAppNavigation();
  return (
    <>
      <header className={`ob-head${icon ? ' has-badge' : ''}`}>
        <div className="top">
          {backHref ? (
            <button className="wback" aria-label="ย้อนกลับ" onClick={() => nav.back(backHref)}>
              <Icon name="back" size={24} />
            </button>
          ) : (
            <span className="wback-sp" />
          )}
          <h2>{icon ? '' : title}</h2>
        </div>
        {step ? <Stepper current={step} /> : null}
        {icon && (
          <span className="ob-badge" aria-hidden="true">
            <Icon name={icon} size={26} />
          </span>
        )}
      </header>
      {icon && title && <h1 className="t ctr ob-title">{title}</h1>}
    </>
  );
}
