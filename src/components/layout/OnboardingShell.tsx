import type { ReactNode } from 'react';
import { Art } from '@/components/ui/Art';
import { Icon } from '@/components/ui/Icon';
const HIGHLIGHTS = [
  { icon: 'shield', text: 'ยืนยันตัวตนทุกครั้งที่บันทึก' },
  { icon: 'users', text: 'ส่งต่อให้คนที่ไว้ใจ' },
  { icon: 'lock', text: 'ปลดล็อกเมื่อได้รับอนุมัติ' },
] as const;
/** Split layout for sign-in and registration: brand panel (wide only) + the step content. */
export function OnboardingShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell ob">
      <aside className="ob-brand">
        <Art name="logoClear" width={100} className="obb-logo" preload />
        <h2>WANGJAI</h2>
        <div className="th">วางใจ</div>
        <p>
          วางแผนชีวิต ฝากความตั้งใจ
          <br />
          ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ
        </p>
        <Art name="tree" width={520} className="obb-tree" preload />
        <ul className="obb-hl">
          {HIGHLIGHTS.map((h) => (
            <li key={h.text}>
              <Icon name={h.icon} size={18} />
              {h.text}
            </li>
          ))}
        </ul>
      </aside>
      <div className="ob-main">
        <div className="ob-in">{children}</div>
      </div>
    </div>
  );
}
