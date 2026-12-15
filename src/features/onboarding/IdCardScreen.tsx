'use client';

import { useEffect, useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';
import { useDemoStore } from '@/store/demo-store';
import { IdentitySummary } from './components/IdentitySummary';
import { OnboardingTop } from './components/OnboardingTop';

const STEPS: { icon: IconName; text: string }[] = [
  { icon: 'idcard', text: 'สแกนบัตรประชาชน' },
  { icon: 'shield', text: 'ตรวจสอบข้อมูลกับ DOPA' },
  { icon: 'mobile', text: 'ยืนยันเบอร์มือถือ' },
  { icon: 'key', text: 'ตั้งรหัส PIN' },
];

const SCAN_MS = 1400;

export function IdCardScreen() {
  const nav = useAppNavigation();
  const log = useDemoStore((s) => s.log);
  const [scan, setScan] = useState<'idle' | 'loading' | 'done'>('idle');

  useEffect(() => {
    if (scan !== 'loading') return;
    const t = setTimeout(() => {
      setScan('done');
      log('ระบบ', 'auth', 'อ่านข้อมูลบัตรประชาชน (จำลอง)');
    }, SCAN_MS);
    return () => clearTimeout(t);
  }, [scan, log]);

  return (
    <>
      <OnboardingTop title="ลงทะเบียน" step={1} backHref="/owner/register" />
      <h1 className="t ctr" style={{ fontSize: 20 }}>
        ยืนยันตัวตนด้วยบัตรประชาชน
      </h1>
      <div className="idc">
        <b style={{ fontSize: 12 }}>บัตรประจำตัวประชาชน</b>
        <div style={{ fontSize: 10 }}>Thai National ID Card</div>
        <div className="ln" style={{ width: '60%', marginTop: 14 }} />
        <div className="ln" style={{ width: '45%' }} />
        <div className="chipm" />
        <div className="ph">
          <Icon name="user" size={30} />
        </div>
      </div>
      {scan === 'loading' && (
        <div className="ctr">
          <div className="spin" />
          <p className="sm mut">กำลังอ่านข้อมูลจากบัตร (จำลอง)…</p>
        </div>
      )}
      {scan === 'done' && (
        <>
          <IdentitySummary />
          <div className="stk mt">
            <button className="btn w" onClick={() => nav.push('/owner/register/dopa')}>
              ตรวจสอบข้อมูลกับ DOPA
            </button>
          </div>
        </>
      )}
      {scan === 'idle' && (
        <>
          <ul className="rules" style={{ marginLeft: 20 }}>
            {STEPS.map((s) => (
              <li key={s.text} style={{ color: 'var(--ink)' }}>
                <Icon name={s.icon} size={18} /> {s.text}
              </li>
            ))}
          </ul>
          <div className="stk mt">
            <button className="btn w" onClick={() => setScan('loading')}>
              <Icon name="idcard" size={20} /> สแกนบัตรประชาชน
            </button>
          </div>
        </>
      )}
    </>
  );
}
