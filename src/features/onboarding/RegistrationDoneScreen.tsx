'use client';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Art } from '@/components/ui/Art';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';
import { useDemoStore } from '@/store/demo-store';
import { OnboardingTop } from './components/OnboardingTop';
const NEXT_STEPS: { icon: IconName; text: string }[] = [
  { icon: 'clipcheck', text: 'กรอกข้อมูลส่วนตัวและสุขภาพ' },
  { icon: 'users', text: 'เพิ่มผู้รับรู้ที่คุณไว้ใจ' },
  { icon: 'lock', text: 'กำหนดสิทธิ์การเข้าถึงข้อมูล' },
];
export function RegistrationDoneScreen() {
  const nav = useAppNavigation();
  const completeSignIn = useDemoStore((s) => s.completeSignIn);
  const enter = () => {
    completeSignIn(true);
    nav.reset('/owner');
  };
  return (
    <>
      <OnboardingTop />
      <div className="done">
        <div className="ok-badge lg">
          <Art name="success" width={72} className="hero-art" preload />
        </div>
        <h1 className="t">ลงทะเบียนสำเร็จ</h1>
        <p className="mut">คุณสามารถเริ่มจัดการข้อมูลและบันทึกความประสงค์ได้แล้ว</p>
        <div className="next-steps">
          <b>ขั้นต่อไปที่แนะนำ</b>
          <ul>
            {NEXT_STEPS.map((s) => (
              <li key={s.text}>
                <span className="ci">
                  <Icon name={s.icon} size={16} />
                </span>
                {s.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="stk">
          <button className="btn w" onClick={enter}>
            เข้าสู่หน้าหลัก
          </button>
        </div>
      </div>
    </>
  );
}
