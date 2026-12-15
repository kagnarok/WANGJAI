'use client';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
/** Registration steps. Labels show under the circles on wide layouts only. */
const STEPS = ['สแกนบัตร', 'ตรวจสอบ DOPA', 'ยืนยันเบอร์', 'ตั้ง PIN'];
export function Stepper({ current }: { current: number }) {
  return (
    <div className="steps">
      {STEPS.map((label, idx) => {
        const i = idx + 1;
        const state = i < current ? 'dn' : i === current ? 'on' : '';
        return (
          <span key={label} style={{ display: 'contents' }}>
            <span className={`num ${state}`.trim()} aria-current={i === current ? 'step' : undefined}>
              {i < current ? <Icon name="check" size={16} /> : i}
              <small className="sl">{label}</small>
            </span>
            {i < STEPS.length && <i className={i < current ? 'dn' : undefined} />}
          </span>
        );
      })}
    </div>
  );
}
interface OnboardingTopProps {
  title?: string;
  /** Registration step (1-4). Shown as the stepper; on mobile it is hidden when `icon` is set. */
  step?: number;
  /** Hero icon on the sheet edge (mobile screens 03–06). The title then moves into the sheet. */
  icon?: IconName;
  /** Omit to hide the back button (screen 07). */
  backHref?: string;
}
export function OnboardingTop({ title, step, icon, backHref }: OnboardingTopProps) {
  const nav = useAppNavigation();
  const cls = ['ob-head', icon && 'has-badge', !title && !backHref && 'bare'].filter(Boolean).join(' ');
  return (
    <>
      <header className={cls}>
        <div className="top">
          {backHref ? (
            <button className="wback" aria-label="ย้อนกลับ" onClick={() => nav.back(backHref)}>
              <Icon name="back" size={24} />
            </button>
          ) : (
            <span className="wback-sp" />
          )}
          <h2>{title}</h2>
          {step ? <span className="ob-stepn">ขั้นตอน {step} จาก 4</span> : null}
        </div>
        {step ? <Stepper current={step} /> : null}
        {icon && (
          <span className="ob-badge" aria-hidden="true">
            <Icon name={icon} size={26} />
          </span>
        )}
      </header>
      {icon && title && (
        <p className="t ctr ob-title" role="heading" aria-level={1}>
          {title}
        </p>
      )}
    </>
  );
}
