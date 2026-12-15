'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Icon } from '@/components/ui/Icon';
import { TreeIllustration } from '@/components/ui/Illustrations';
import type { IconName } from '@/components/ui/icon-paths';
import { useDemoStore } from '@/store/demo-store';

const FEATURES: { icon: IconName; text: string }[] = [
  { icon: 'edit', text: 'บันทึกความประสงค์' },
  { icon: 'coins', text: 'จัดการทรัพย์สินและเอกสาร' },
  { icon: 'shield', text: 'ส่งต่อข้อมูลอย่างปลอดภัย' },
];

export function WelcomeScreen() {
  const router = useRouter();
  const nav = useAppNavigation();
  const onboarded = useDemoStore((s) => s.onboarded);
  const completeSignIn = useDemoStore((s) => s.completeSignIn);
  const log = useDemoStore((s) => s.log);

  useEffect(() => {
    if (onboarded) router.replace('/owner');
  }, [onboarded, router]);

  const useSampleAccount = () => {
    completeSignIn();
    log('เจ้าของบัญชี', 'auth', 'เข้าสู่ระบบด้วยบัญชีตัวอย่าง');
    nav.reset('/owner');
  };

  return (
    <>
      <div className="only-n">
        <div className="hero">
          <div className="logo" style={{ margin: '0 auto 8px', width: 54, height: 54, background: '#ffffff2e' }}>
            <Icon name="heart" size={30} />
          </div>
          <h2>WANGJAI</h2>
          <div className="th">วางใจ</div>
          <p>วางแผนชีวิต ฝากความตั้งใจ ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ</p>
          <TreeIllustration />
        </div>
      </div>
      <div className="stk" style={{ marginTop: 'auto' }}>
        <div className="feat">
          {FEATURES.map((f) => (
            <div key={f.text}>
              <span className="ico">
                <Icon name={f.icon} />
              </span>
              {f.text}
            </div>
          ))}
        </div>
        <button className="btn w" onClick={() => nav.push('/owner/register')}>
          เริ่มต้นใช้งาน
        </button>
        <button className="btn ol w" onClick={() => nav.push('/owner/login')}>
          เข้าสู่ระบบ
        </button>
        <button className="btn ghost w" onClick={useSampleAccount}>
          ข้ามไปใช้บัญชีตัวอย่าง (เดโม)
        </button>
        <p className="xs mut ctr">
          Prototype: DOPA, Face Recognition, OTP, SMS/Push และการตรวจใบมรณะบัตรเป็นการจำลองทั้งหมด
        </p>
      </div>
    </>
  );
}
