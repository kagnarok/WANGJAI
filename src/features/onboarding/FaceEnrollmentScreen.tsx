'use client';
import { useEffect, useState } from 'react';
import { FaceScan } from '@/components/overlays/FaceScan';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Callout } from '@/components/ui/Callout';
import { FaceIllustration } from '@/components/ui/Illustrations';
import { Icon } from '@/components/ui/Icon';
import { faceErrorText } from '@/lib/face/errors';
import { faPrefetch } from '@/lib/face/loaders';
import { useDemoStore } from '@/store/demo-store';
import { OnboardingTop } from './components/OnboardingTop';

const TEMPLATE_SIZE = 4;

export function FaceEnrollmentScreen() {
  const nav = useAppNavigation();
  const log = useDemoStore((s) => s.log);
  const setFaceTemplate = useDemoStore((s) => s.setFaceTemplate);
  const [mode, setMode] = useState<'intro' | 'scan' | 'fail'>('intro');
  const [error, setError] = useState('');

  useEffect(() => {
    faPrefetch();
  }, []);

  const onSuccess = (descs: number[][]) => {
    setFaceTemplate(descs.slice(0, TEMPLATE_SIZE));
    log('เจ้าของบัญชี', 'auth', 'ลงทะเบียนใบหน้า (Face Enrollment) + Liveness (กะพริบตา หันซ้าย หันขวา) — สำเร็จ');
    setMode('intro');
    nav.push('/owner/register/done');
  };
  const onFail = (code: string) => {
    log('เจ้าของบัญชี', 'auth', `ลงทะเบียนใบหน้า — ไม่สำเร็จ (${code || 'error'})`);
    setError(faceErrorText(code));
    setMode('fail');
  };

  return (
    <>
      <OnboardingTop title="ลงทะเบียนใบหน้า" icon="lock" backHref="/owner/register/pin" />
      <p className="ctr mut sm" style={{ marginTop: 0 }}>
        Face Enrollment — ใช้ยืนยันตัวตนทุกครั้งที่บันทึกข้อมูล
      </p>
      {mode === 'scan' ? (
        <FaceScan mode="enroll" onSuccess={onSuccess} onFail={onFail} />
      ) : (
        <div className={`facebox ${mode === 'fail' ? 'no' : ''}`.trim()}>
          <FaceIllustration />
          <div className="ln" />
        </div>
      )}
      {mode === 'fail' && <Callout tone="error">{error}</Callout>}
      {mode !== 'scan' && (
        <>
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
          <ol className="sm mut">
            <li>กะพริบตา 1 ครั้ง</li>
            <li>หันหน้าไปทางซ้าย</li>
            <li>หันหน้าไปทางขวา</li>
          </ol>
          <div className="stk mt">
            <button className="btn w" onClick={() => setMode('scan')}>
              <Icon name="face" size={20} /> {mode === 'fail' ? 'ลองอีกครั้ง' : 'สแกนใบหน้า'}
            </button>
          </div>
        </>
      )}
      {mode === 'scan' && (
        <div className="stk mt">
          <button className="btn ghost w" onClick={() => setMode('intro')}>
            ยกเลิก
          </button>
        </div>
      )}
      <p className="xs mut ctr mt">ระบบจริงควรเก็บเป็น Face Template ที่เข้ารหัส ไม่เก็บภาพใบหน้าดิบเกินจำเป็น</p>
    </>
  );
}
