'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Art } from '@/components/ui/Art';
import { useDemoStore } from '@/store/demo-store';

export function RegistrationDoneScreen() {
  const nav = useAppNavigation();
  const completeSignIn = useDemoStore((s) => s.completeSignIn);

  const enter = () => {
    completeSignIn(true);
    nav.reset('/owner');
  };

  return (
    <div style={{ margin: 'auto 0' }} className="ctr">
      <Art name="success" width={110} className="hero-art" preload />
      <h1 className="t">ลงทะเบียนสำเร็จ</h1>
      <p className="mut">คุณสามารถเริ่มจัดการข้อมูลและบันทึกความประสงค์ได้แล้ว</p>
      <div className="stk mt2">
        <button className="btn w" onClick={enter}>
          เข้าสู่หน้าหลัก
        </button>
      </div>
    </div>
  );
}
