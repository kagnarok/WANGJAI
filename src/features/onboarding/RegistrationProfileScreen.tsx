'use client';

import { useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Callout } from '@/components/ui/Callout';
import { ChoiceButton } from '@/components/ui/ChoiceButton';
import { isValidEmail, isValidPhone } from '@/lib/form-validation';
import { useDemoStore } from '@/store/demo-store';
import type { RegistrationDraft } from '@/types/domain';
import { OnboardingTop } from './components/OnboardingTop';

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'terms', string>>;

const TEXT_FIELDS: { key: 'name' | 'phone' | 'email'; label: string; type: string }[] = [
  { key: 'name', label: 'ชื่อ-นามสกุล', type: 'text' },
  { key: 'phone', label: 'เบอร์โทรศัพท์มือถือ', type: 'tel' },
  { key: 'email', label: 'อีเมล', type: 'email' },
];

const validate = (r: RegistrationDraft): Errors => {
  const e: Errors = {};
  if (!r.name.trim()) e.name = 'จำเป็นต้องกรอก';
  if (!isValidPhone(r.phone)) e.phone = 'รูปแบบเบอร์โทรไม่ถูกต้อง';
  if (!isValidEmail(r.email)) e.email = 'รูปแบบอีเมลไม่ถูกต้อง';
  if (!r.terms || !r.pdpa) e.terms = 'ต้องยอมรับข้อกำหนดและให้ความยินยอมก่อน';
  return e;
};

export function RegistrationProfileScreen() {
  const nav = useAppNavigation();
  const reg = useDemoStore((s) => s.reg);
  const patch = useDemoStore((s) => s.patchRegistration);
  const [errors, setErrors] = useState<Errors>({});

  const next = () => {
    const e = validate(reg);
    setErrors(e);
    if (!Object.keys(e).length) nav.push('/owner/register/id-card');
  };

  return (
    <>
      <OnboardingTop title="ลงทะเบียน" backHref="/owner/welcome" />
      <p className="mut sm" style={{ marginTop: 0 }}>
        ข้อมูลสมมติถูกกรอกไว้ให้แล้ว แก้ไขได้ตามต้องการ
      </p>
      {TEXT_FIELDS.map((f) => (
        <label key={f.key} className={`fld ${errors[f.key] ? 'err' : ''}`.trim()}>
          <span>
            {f.label} <i>*</i>
          </span>
          <input type={f.type} value={reg[f.key]} onChange={(e) => patch({ [f.key]: e.target.value })} />
          {errors[f.key] && <small className="em">{errors[f.key]}</small>}
        </label>
      ))}
      <div className={`fld ${errors.terms ? 'err' : ''}`.trim()}>
        <div className="opts" style={{ flexDirection: 'column' }}>
          <ChoiceButton kind="checkbox" selected={reg.terms} onClick={() => patch({ terms: !reg.terms })}>
            ยอมรับข้อกำหนดการใช้งาน (Terms of Service)
          </ChoiceButton>
          <ChoiceButton kind="checkbox" selected={reg.pdpa} onClick={() => patch({ pdpa: !reg.pdpa })}>
            ยินยอมให้เก็บและใช้ข้อมูลส่วนบุคคล ข้อมูลสุขภาพ และข้อมูลชีวมิติ ตามวัตถุประสงค์ที่แจ้ง (PDPA)
          </ChoiceButton>
        </div>
        {errors.terms && <small className="em">{errors.terms}</small>}
      </div>
      <Callout tone="info" small>
        ข้อมูลสุขภาพและชีวมิติเป็นข้อมูลอ่อนไหว ใช้เพื่อยืนยันตัวตนและส่งต่อตามความประสงค์ของคุณเท่านั้น
        ถอนความยินยอมหรือขอลบข้อมูลได้ตามกฎหมาย
      </Callout>
      <div className="stk mt">
        <button className="btn w" onClick={next}>
          ถัดไป
        </button>
      </div>
    </>
  );
}
