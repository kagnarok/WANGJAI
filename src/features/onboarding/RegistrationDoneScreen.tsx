'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Icon } from '@/components/ui/Icon';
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
      <div className="big-ok" style={{ width: 110, height: 110 }}>
        <Icon name="check" size={56} />
      </div>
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
