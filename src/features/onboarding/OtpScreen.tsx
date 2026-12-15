'use client';

import { useEffect, useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { DigitInput } from '@/components/ui/DigitInput';
import { Art } from '@/components/ui/Art';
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
      <OnboardingTop title="ยืนยันเบอร์มือถือ" icon="mobile" step={3} backHref="/owner/register/dopa" />
      <div className="ctr">
        <Art name="otp" width={84} className="hero-art" />
        <h2 style={{ fontSize: 19, fontWeight: 700 }}>กรอกรหัส OTP</h2>
        <p className="sm" style={{ margin: '2px 0 14px', fontWeight: 500 }}>
          ที่ส่งไปยังเบอร์ {phone}
        </p>
      </div>
      <DigitInput value={otp} onChange={setOtp} error={!!error} autoFocus onEnter={next} />
      <p className="ctr sm" style={{ color: 'var(--bad)', minHeight: '1.4em' }}>
        {error}
      </p>
      <p className="ctr sm mut">
        ไม่ได้รับรหัส?{' '}
        {seconds > 0 ? (
          <span className="link-p">
            ส่งอีกครั้ง <span className="mut">({seconds}s)</span>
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
