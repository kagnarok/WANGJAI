'use client';

import { useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { DigitInput } from '@/components/ui/DigitInput';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/store/demo-store';
import { ownerName } from '@/store/selectors';
import { OnboardingTop } from './components/OnboardingTop';

export function LoginScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const signIn = () => {
    if (pin === state.pin) {
      state.completeSignIn();
      state.log('เจ้าของบัญชี', 'auth', 'เข้าสู่ระบบด้วย PIN — สำเร็จ');
      nav.reset('/owner');
    } else {
      setError('รหัส PIN ไม่ถูกต้อง');
      setPin('');
      setAttempt((n) => n + 1); // remounts the input so it regains focus
    }
  };

  return (
    <>
      <OnboardingTop title="เข้าสู่ระบบ" backHref="/owner/welcome" />
      <div className="ctr">
        <div className="big-ok" style={{ background: 'var(--soft)', color: 'var(--p)' }}>
          <Icon name="lock" size={36} />
        </div>
        <h1 className="t">ใส่รหัส PIN 6 หลัก</h1>
        <p className="mut sm">บัญชีตัวอย่าง: {ownerName(state)}</p>
      </div>
      <DigitInput key={attempt} value={pin} onChange={setPin} autoFocus onEnter={signIn} />
      <p className="ctr xs mut mt">
        PIN ปัจจุบันของเดโม: <b>{state.pin}</b>
      </p>
      <p className="ctr sm" style={{ color: 'var(--bad)' }}>
        {error}
      </p>
      <div className="stk mt">
        <button className="btn w" onClick={signIn}>
          เข้าสู่ระบบ
        </button>
      </div>
    </>
  );
}
