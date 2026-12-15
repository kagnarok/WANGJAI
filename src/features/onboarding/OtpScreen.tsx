'use client';

import { useEffect, useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { DigitInput } from '@/components/ui/DigitInput';
import { Icon } from '@/components/ui/Icon';
import { DEMO_OTP } from '@/config/status';
import { useDemoStore } from '@/store/demo-store';
import { toast } from '@/store/toast-store';
import { OnboardingTop } from './components/OnboardingTop';

const RESEND_SECONDS = 58;

export function OtpScreen() {
  const nav = useAppNavigation();
  const phone = useDemoStore((s) => s.reg.phone);
  const log = useDemoStore((s) => s.log);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const next = () => {
    if (otp === DEMO_OTP) {
      setError('');
      log('ระบบ', 'auth', 'ยืนยันเบอร์โทรด้วย OTP — สำเร็จ (จำลอง)');
      nav.push('/owner/register/pin');
    } else setError('รหัส OTP ไม่ถูกต้อง กรุณาลองใหม่');
  };

  const resend = () => {
    toast('ส่งรหัส OTP ใหม่แล้ว (จำลอง)');
    setSeconds(RESEND_SECONDS);
  };

  return (
    <>
      <OnboardingTop title="ลงทะเบียน" step={3} backHref="/owner/register/dopa" />
      <div className="ctr">
        <div className="big-ok" style={{ background: 'var(--soft)', color: 'var(--p)' }}>
          <Icon name="mobile" size={38} />
        </div>
        <h1 className="t">กรอกรหัส OTP</h1>
        <p className="mut sm">ที่ส่งไปยังเบอร์ {phone}</p>
      </div>
      <DigitInput value={otp} onChange={setOtp} error={!!error} autoFocus onEnter={next} />
      <p className="ctr sm" style={{ color: 'var(--bad)', minHeight: '1.4em' }}>
        {error}
      </p>
      <p className="ctr sm mut">
        ไม่ได้รับรหัส?{' '}
        {seconds > 0 ? (
          <span>
            ส่งอีกครั้ง (<b>{seconds}</b>s)
          </span>
        ) : (
          <button className="btn ghost sm" onClick={resend}>
            ส่งอีกครั้ง
          </button>
        )}
      </p>
      <p className="ctr xs mut">
        รหัสจำลองสำหรับเดโม: <b>{DEMO_OTP}</b>
      </p>
      <div className="stk mt">
        <button className="btn w" onClick={next}>
          ถัดไป
        </button>
      </div>
    </>
  );
}
