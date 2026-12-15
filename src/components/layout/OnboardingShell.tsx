import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { TreeIllustration } from '@/components/ui/Illustrations';

const HIGHLIGHTS = [
  { icon: 'shield', text: 'ยืนยันตัวตนทุกครั้งที่บันทึก' },
  { icon: 'users', text: 'ส่งต่อให้คนที่ไว้ใจ' },
  { icon: 'lock', text: 'ปลดล็อกสินทรัพย์เมื่อได้รับอนุมัติ' },
] as const;

/** Split layout for sign-in and registration: brand panel (wide only) + the step content. */
export function OnboardingShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell ob">
      <aside className="ob-brand">
        <div className="row" style={{ gap: 14 }}>
          <div className="logo" style={{ width: 56, height: 56, borderRadius: 16, background: '#ffffff2e' }}>
            <Icon name="heart" size={30} />
          </div>
          <div>
            <h2>WANGJAI</h2>
            <div className="th">วางใจ</div>
          </div>
        </div>
        <p>วางแผนชีวิต ฝากความตั้งใจ ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ</p>
        <TreeIllustration />
        <div className="row" style={{ gap: 22, fontSize: 14, opacity: 0.92 }}>
          {HIGHLIGHTS.map((h) => (
            <div className="row" style={{ gap: 8 }} key={h.text}>
              <Icon name={h.icon} size={18} />
              {h.text}
            </div>
          ))}
        </div>
      </aside>
      <div className="ob-main">
        <div className="ob-in">{children}</div>
      </div>
    </div>
  );
}
