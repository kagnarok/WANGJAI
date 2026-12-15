'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Art } from '@/components/ui/Art';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';
import { useDemoStore } from '@/store/demo-store';

/** `lines` are the two-line mobile labels; wide layouts join them and add `sub`. */
const FEATURES: { icon: IconName; lines: string[]; sub: string }[] = [
  { icon: 'clipcheck', lines: ['บันทึกความประสงค์'], sub: 'การรักษา การดูแล และสิ่งที่อยากให้เกิดขึ้น' },
  { icon: 'fileheart', lines: ['จัดการทรัพย์สิน', 'และเอกสาร'], sub: 'บัญชี ประกัน ที่ดิน และเอกสารสำคัญ' },
  { icon: 'shieldlock', lines: ['ส่งต่อข้อมูล', 'อย่างปลอดภัย'], sub: 'ปลดล็อกเฉพาะเมื่อได้รับอนุมัติ' },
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
    <div className="welcome">
      <div className="only-n wl-top">
        <Art name="logoClear" width={88} className="wl-logo" preload />
        <h2>WANGJAI</h2>
        <div className="th">วางใจ</div>
        <p>
          วางแผนชีวิต ฝากความตั้งใจ
          <br />
          ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ
        </p>
        <Art name="tree" width={340} className="wl-tree" preload />
      </div>
      <div className="only-w wl-intro">
        <span className="eyebrow">ยินดีต้อนรับสู่ WANGJAI</span>
        <h1>
          เริ่มวางแผนสิ่งสำคัญ
          <br />
          ให้คนที่คุณไว้ใจ
        </h1>
        <p>จัดเก็บความประสงค์ ทรัพย์สิน และเอกสารสำคัญไว้ในที่เดียว แล้วส่งต่ออย่างปลอดภัยเมื่อถึงเวลา</p>
      </div>
      <div className="wl-bot">
        <ul className="feat">
          {FEATURES.map((f) => (
            <li key={f.icon}>
              <span className="fi">
                <Icon name={f.icon} size={30} strokeWidth={1.8} />
              </span>
              <span className="ft">
                <span>
                  {f.lines.map((l, i) => (
                    <span key={l}>
                      {i > 0 && <br />}
                      {l}
                    </span>
                  ))}
                </span>
                <small className="only-w">{f.sub}</small>
              </span>
            </li>
          ))}
        </ul>
        <div className="stk">
          <button className="btn w" onClick={() => nav.push('/owner/register')}>
            เริ่มต้นใช้งาน
          </button>
          <button className="btn ol w" onClick={() => nav.push('/owner/login')}>
            เข้าสู่ระบบ
          </button>
        </div>
        <button className="wl-link" onClick={useSampleAccount}>
          ข้ามไปใช้บัญชีตัวอย่าง (เดโม)
        </button>
        <p className="wl-note">Prototype: DOPA, Face Recognition, OTP, SMS/Push และการตรวจใบมรณะบัตรเป็นการจำลองทั้งหมด</p>
      </div>
    </div>
  );
}
