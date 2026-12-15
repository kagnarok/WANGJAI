'use client';

import { useState } from 'react';
import { Callout } from '@/components/ui/Callout';
import { ChoiceButton } from '@/components/ui/ChoiceButton';
import { DigitInput } from '@/components/ui/DigitInput';
import { Icon } from '@/components/ui/Icon';
import { DEMO_OTP } from '@/config/status';
import { maskPhone, normalizeId } from '@/lib/identity';
import { useDemoStore } from '@/store/demo-store';
import { ownerName } from '@/store/selectors';
import type { Contact, IdType } from '@/types/domain';

const ID_TYPES: IdType[] = ['บัตรประชาชน', 'Passport'];
const OWNER_ID = 'WJ-000123';

/** ID Mapping: the contact signs in with the ID number the owner registered, then confirms with OTP. */
export function PairingCard({ contact: c }: { contact: Contact }) {
  const state = useDemoStore();
  const [type, setType] = useState<IdType>(c.idType || 'บัตรประชาชน');
  const [idNo, setIdNo] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');

  const find = () => {
    if (!idNo.trim()) return setError('กรุณากรอกเลข');
    if (c.status === 'active' && c.idType === type && normalizeId(c.idNo) === normalizeId(idNo)) {
      setError('');
      setStep(2);
      state.log(c.name, 'access', `ตรวจ ID Mapping ด้วย ${type} — ตรงกับผู้รับรู้ของ Owner ID ${OWNER_ID}`);
    } else {
      setError('ไม่พบบัญชีที่เชื่อมโยงกับเลขนี้ กรุณาตรวจสอบประเภทเอกสารและเลขอีกครั้ง');
      state.log('ไม่ระบุตัวตน', 'access', `ตรวจ ID Mapping ด้วย ${type} — ไม่พบการเชื่อมโยง`);
    }
  };

  const confirm = () => {
    if (otp !== DEMO_OTP) return setError('รหัส OTP ไม่ถูกต้อง');
    state.pairContact(c.id);
  };

  if (step === 2) {
    return (
      <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
        <div className="big-ok">
          <Icon name="check" size={40} />
        </div>
        <h3 className="ctr">พบบัญชีที่เชื่อมโยงกับคุณ</h3>
        <div className="vrow mt">
          <span>เจ้าของข้อมูล</span>
          <b>{ownerName(state)}</b>
        </div>
        <div className="vrow">
          <span>Owner ID</span>
          <b>{OWNER_ID}</b>
        </div>
        <div className="vrow">
          <span>คุณถูกระบุเป็น</span>
          <b>{c.rel}</b>
        </div>
        <p className="sm mut ctr mt">ยืนยันอุปกรณ์นี้ด้วยรหัส OTP ที่ส่งไปยัง {maskPhone(c.phone)} (จำลอง)</p>
        <DigitInput
          value={otp}
          onChange={(v) => {
            setOtp(v);
            setError('');
          }}
          error={!!error}
          autoFocus
          onEnter={confirm}
        />
        <p className="ctr xs mut mt">
          รหัสจำลองสำหรับเดโม: <b>{DEMO_OTP}</b>
        </p>
        {error && (
          <p className="ctr sm" style={{ color: 'var(--bad)' }}>
            {error}
          </p>
        )}
        <div className="stk mt">
          <button className="btn w" onClick={confirm}>
            ยืนยันและจับคู่กับ Owner ID
          </button>
          <button
            className="btn ol w"
            onClick={() => {
              setStep(1);
              setError('');
            }}
          >
            ย้อนกลับ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
      <div className="ico" style={{ width: 64, height: 64, margin: '4px auto 10px', borderRadius: 18 }}>
        <Icon name="idcard" size={32} />
      </div>
      <h3 className="ctr">เข้าสู่ระบบในฐานะผู้รับรู้</h3>
      <p className="sm mut ctr" style={{ marginTop: 4 }}>
        ใช้เลขบัตรประชาชนหรือ Passport ของคุณ เพื่อเชื่อมโยงกับบัญชีเจ้าของข้อมูลที่ระบุคุณไว้
      </p>
      <div className="fld mt">
        <span>ประเภทเอกสาร</span>
        <div className="opts">
          {ID_TYPES.map((o) => (
            <ChoiceButton
              key={o}
              kind="radio"
              selected={type === o}
              onClick={() => {
                setType(o);
                setError('');
              }}
            >
              {o}
            </ChoiceButton>
          ))}
        </div>
      </div>
      <label className={`fld ${error ? 'err' : ''}`.trim()}>
        <span>{type === 'Passport' ? 'เลข Passport' : 'เลขบัตรประชาชน 13 หลัก'}</span>
        <input
          value={idNo}
          inputMode={type === 'Passport' ? undefined : 'numeric'}
          autoComplete="off"
          onChange={(e) => setIdNo(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && find()}
        />
        {error && <small className="em">{error}</small>}
      </label>
      <Callout tone="info" icon="info" small>
        เดโม: เลขที่เจ้าของระบุไว้สำหรับ {c.name} คือ{' '}
        <b>
          {c.idType} {c.idNo}
        </b>
      </Callout>
      <div className="stk mt">
        <button className="btn w" onClick={find}>
          ค้นหาบัญชีที่เชื่อมโยง
        </button>
      </div>
    </div>
  );
}
