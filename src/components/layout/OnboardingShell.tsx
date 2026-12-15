import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/ui/Art';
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
          <BrandLogo size={64} />
          <div>
            <h2>WANGJAI</h2>
            <div className="th">วางใจ</div>
          </div>
        </div>
        <p>วางแผนชีวิต ฝากความตั้งใจ ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ</p>
        <TreeIllustration width={460} />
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
