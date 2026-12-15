'use client';

import { useEffect, useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Art } from '@/components/ui/Art';
import { Callout } from '@/components/ui/Callout';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/store/demo-store';
import { useSimStore } from '@/store/sim-store';
import { IdentitySummary } from './components/IdentitySummary';
import { OnboardingTop } from './components/OnboardingTop';

const DOPA_MS = 1600;

export function DopaScreen() {
  const nav = useAppNavigation();
  const log = useDemoStore((s) => s.log);
  const [result, setResult] = useState<'pending' | 'ok' | 'fail'>('pending');

  useEffect(() => {
    if (result !== 'pending') return;
    const t = setTimeout(() => {
      if (useSimStore.getState().dopa === 'fail') {
        setResult('fail');
        log('ระบบ', 'auth', 'ตรวจสอบกับ DOPA — ไม่ผ่าน (จำลอง)');
        return;
      }
      setResult('ok');
      log('ระบบ', 'auth', 'ตรวจสอบข้อมูลบัตรกับ DOPA — ผ่าน (จำลอง)');
    }, DOPA_MS);
    return () => clearTimeout(t);
  }, [result, log]);

  const simulateMismatch = () => {
    setResult('fail');
    log('ระบบ', 'auth', 'ตรวจสอบกับ DOPA — ไม่ผ่าน (จำลอง)');
  };

  return (
    <>
      <OnboardingTop title="ตรวจสอบข้อมูลกับ DOPA" icon="shield" step={2} backHref="/owner/register/id-card" />
      {result === 'fail' && (
        <>
          <div className="big-no">
            <Icon name="x" size={40} />
          </div>
          <h1 className="t ctr">ข้อมูลไม่ตรงกับฐานข้อมูล</h1>
          <p className="ctr mut">กรุณาตรวจสอบบัตรและสแกนใหม่อีกครั้ง หากยังไม่ผ่าน ติดต่อเจ้าหน้าที่</p>
          <div className="stk mt">
            <button className="btn w" onClick={() => setResult('pending')}>
              ตรวจสอบอีกครั้ง
            </button>
          </div>
        </>
      )}
      {result === 'ok' && (
        <>
          <div className="ok-badge">
            <Art name="success" width={52} className="hero-art" />
          </div>
          <h2 className="ctr" style={{ fontSize: 20, fontWeight: 700 }}>
            ตรวจสอบข้อมูลสำเร็จ
          </h2>
          <p className="ctr mut sm">(DOPA — ผลจำลอง)</p>
          <IdentitySummary />
          <Callout tone="ok" small className="mt">
            ข้อมูลตรงตามฐานข้อมูลกรมการปกครอง (จำลอง)
          </Callout>
          <div className="stk mt">
            <button className="btn w" onClick={() => nav.push('/owner/register/otp')}>
              ถัดไป
            </button>
          </div>
        </>
      )}
      {result === 'pending' && (
        <div className="ctr" style={{ padding: '40px 0' }}>
          <div className="spin" />
          <p className="mut">กำลังตรวจสอบกับ DOPA (จำลอง)…</p>
          <button className="btn ghost sm" onClick={simulateMismatch}>
            จำลองกรณีข้อมูลไม่ตรง
          </button>
        </div>
      )}
    </>
  );
}
