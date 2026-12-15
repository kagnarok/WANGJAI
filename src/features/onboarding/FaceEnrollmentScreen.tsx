'use client';

import { useEffect, useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Callout } from '@/components/ui/Callout';
import { FaceIllustration } from '@/components/ui/Illustrations';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/store/demo-store';
import { useSimStore } from '@/store/sim-store';
import { OnboardingTop } from './components/OnboardingTop';

const ENROLL_MS = 2400;

export function FaceEnrollmentScreen() {
  const nav = useAppNavigation();
  const log = useDemoStore((s) => s.log);
  const [mode, setMode] = useState<'intro' | 'scan' | 'fail'>('intro');
  const [simulate, setSimulate] = useState<'pass' | 'fail'>('pass');

  useEffect(() => {
    if (mode !== 'scan') return;
    const t = setTimeout(() => {
      if ((useSimStore.getState().faceEnroll ?? simulate) === 'fail') {
        log('เจ้าของบัญชี', 'auth', 'ลงทะเบียนใบหน้า — ไม่สำเร็จ');
        setMode('fail');
      } else {
        log('เจ้าของบัญชี', 'auth', 'ลงทะเบียนใบหน้า (Face Enrollment) + Liveness — สำเร็จ');
        setMode('intro');
        nav.push('/owner/register/done');
      }
    }, ENROLL_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, simulate, log]);

  return (
    <>
      <OnboardingTop title="ลงทะเบียนใบหน้า" icon="lock" backHref="/owner/register/pin" />
      <p className="ctr mut sm" style={{ marginTop: 0 }}>
        Face Enrollment — ใช้ยืนยันตัวตนทุกครั้งที่บันทึกข้อมูล
      </p>
      <div className="face-row">
        <div className={`facebox ${mode === 'scan' ? 'scan' : mode === 'fail' ? 'no' : ''}`.trim()}>
          <FaceIllustration />
          <div className="ln" />
        </div>
        {mode === 'intro' && (
          <div className="tips">
            <div>
              <Icon name="eye" size={22} />
              มองกล้องตรง
            </div>
            <div>
              <Icon name="glasses" size={22} />
              ไม่สวมแว่นกันแดด
            </div>
            <div>
              <Icon name="sun" size={22} />
              อยู่ในที่มีแสงเพียงพอ
            </div>
          </div>
        )}
      </div>
      {mode === 'scan' && <p className="ctr sm">กำลังตรวจ Liveness — กะพริบตาช้า ๆ…</p>}
      {mode === 'fail' && (
        <Callout tone="error">ลงทะเบียนใบหน้าไม่สำเร็จ กรุณาอยู่ในที่มีแสงเพียงพอและมองกล้องตรง ๆ แล้วลองใหม่</Callout>
      )}
      {mode === 'intro' && (
        <>
          <div className="ctr">
            <span className="xs mut">ผลจำลอง</span>
            <div className="filt" style={{ justifyContent: 'center', marginTop: 6 }}>
              <button className={simulate === 'pass' ? 'on' : ''} onClick={() => setSimulate('pass')}>
                ผ่าน
              </button>
              <button className={simulate === 'fail' ? 'on' : ''} onClick={() => setSimulate('fail')}>
                ไม่ผ่าน
              </button>
            </div>
          </div>
        </>
      )}
      {mode !== 'scan' && (
        <div className="stk mt">
          <button className="btn w" onClick={() => setMode('scan')}>
            <Icon name="face" size={20} /> {mode === 'fail' ? 'ลองอีกครั้ง' : 'สแกนใบหน้า'}
          </button>
        </div>
      )}
      <p className="xs mut ctr mt">ระบบจริงควรเก็บเป็น Face Template ที่เข้ารหัส ไม่เก็บภาพใบหน้าดิบเกินจำเป็น</p>
    </>
  );
}
