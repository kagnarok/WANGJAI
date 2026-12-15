'use client';

import { useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { DigitInput } from '@/components/ui/DigitInput';
import { Icon } from '@/components/ui/Icon';
import { isWeakPin } from '@/lib/identity';
import { useDemoStore } from '@/store/demo-store';
import { OnboardingTop } from './components/OnboardingTop';

export function PinScreen() {
  const nav = useAppNavigation();
  const setPin = useDemoStore((s) => s.setPin);
  const [pin, setPinValue] = useState('');
  const [confirm, setConfirm] = useState('');

  const rules = [
    { label: 'PIN 6 หลัก', ok: pin.length === 6 },
    { label: 'ไม่ใช้เลขเรียงหรือเลขซ้ำที่คาดเดาง่าย', ok: pin.length === 6 && !isWeakPin(pin) },
    { label: 'รหัสทั้งสองช่องตรงกัน', ok: pin.length === 6 && pin === confirm },
  ];
  const valid = rules.every((r) => r.ok);

  const create = () => {
    setPin(pin);
    nav.push('/owner/register/face');
  };

  return (
    <>
      <OnboardingTop title="ลงทะเบียน" step={4} backHref="/owner/register/otp" />
      <div className="ctr">
        <div className="big-ok" style={{ background: 'var(--soft)', color: 'var(--p)' }}>
          <Icon name="lock" size={36} />
        </div>
        <h1 className="t">ตั้งรหัส PIN 6 หลัก</h1>
        <p className="mut sm">สำหรับเข้าใช้งานแอป</p>
      </div>
      <DigitInput variant="pin" value={pin} onChange={setPinValue} autoFocus label="PIN" />
      <p className="ctr sm mt">ยืนยันรหัส PIN อีกครั้ง</p>
      <DigitInput
        variant="pin"
        value={confirm}
        onChange={setConfirm}
        label="ยืนยัน PIN"
        onEnter={valid ? create : undefined}
      />
      <ul className="rules">
        {rules.map((r) => (
          <li key={r.label} className={r.ok ? 'ok' : ''}>
            <Icon name="check" size={16} /> {r.label}
          </li>
        ))}
      </ul>
      <div className="stk">
        <button className="btn w" disabled={!valid} onClick={create}>
          สร้างบัญชี
        </button>
      </div>
    </>
  );
}
