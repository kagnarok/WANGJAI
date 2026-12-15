'use client';
import { useEffect, useRef, useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { useOverlay } from '@/components/overlays/OverlayProvider';
import { Art } from '@/components/ui/Art';
import { Icon } from '@/components/ui/Icon';
import { today } from '@/lib/format';
import { fmtId, thaiIdOk } from '@/lib/thai-id';
import { useDemoStore } from '@/store/demo-store';
import { useToastStore } from '@/store/toast-store';
import { IdCardScanner, type IdScanOutcome } from './components/IdCardScanner';
import { OnboardingTop } from './components/OnboardingTop';

type Errors = Partial<Record<'idno' | 'dob' | 'img', string>>;

export function IdCardScreen() {
  const nav = useAppNavigation();
  const { openSheet, closeSheet } = useOverlay();
  const log = useDemoStore((s) => s.log);
  const reg = useDemoStore((s) => s.reg);
  const patch = useDemoStore((s) => s.patchRegistration);
  const toast = useToastStore((s) => s.push);
  const [errors, setErrors] = useState<Errors>({});
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const clearErr = (...keys: (keyof Errors)[]) =>
    setErrors((e) => {
      const n = { ...e };
      keys.forEach((k) => delete n[k]);
      return n;
    });

  /** Background fill when the user confirmed while OCR was still running: never overwrite fields changed since. */
  const fillLate = (o: IdScanOutcome, base: { no: string; dob: string }) => {
    o.pending?.then((r) => {
      if (!r || !alive.current) return;
      const cur = useDemoStore.getState().reg;
      if (cur.idImg !== o.img) return;
      const got: string[] = [];
      const miss = [!r.no && 'เลขบัตร', !r.dob && 'วันเกิด'].filter(Boolean);
      const p: { idno?: string; dob?: string } = {};
      if (r.no && cur.idno === base.no) {
        p.idno = fmtId(r.no);
        got.push('เลขบัตร');
      }
      if (r.dob && cur.dob === base.dob) {
        p.dob = r.dob;
        got.push('วันเกิด');
      }
      if (got.length) {
        patch(p);
        clearErr(...(Object.keys(p) as (keyof Errors)[]));
        toast(
          `กรอก${got.join('และ')}จากภาพให้แล้ว ตรวจให้ตรงกับบัตร` +
            (miss.length ? ` · อ่าน${miss.join('และ')}ไม่ได้ กรุณากรอกเอง` : ''),
          'ok',
        );
      } else if (miss.length) toast(`อ่าน${miss.join('และ')}จากภาพไม่ได้ กรุณากรอกเอง`, 'bad');
    });
  };

  const confirmImage = (o: IdScanOutcome) => {
    const r = o.result;
    const p: { idImg: string; idno?: string; dob?: string } = { idImg: o.img };
    if (r?.status === 'done') {
      if (r.no) p.idno = fmtId(r.no);
      if (r.dob) p.dob = r.dob;
    }
    const base = { no: p.idno ?? reg.idno, dob: p.dob ?? reg.dob };
    patch(p);
    clearErr('img', ...(p.idno ? (['idno'] as const) : []), ...(p.dob ? (['dob'] as const) : []));
    log(
      'เจ้าของบัญชี',
      'auth',
      'สแกนบัตรประชาชนด้วยกล้อง' + (r?.status === 'done' && (r.no || r.dob) ? ' — อ่านข้อมูลจากบัตรอัตโนมัติ' : ''),
    );
    closeSheet();
    fillLate(o, base);
  };

  const scan = () =>
    openSheet(<IdCardScanner onConfirm={confirmImage} onCancel={closeSheet} />, { dismissible: false });

  const next = () => {
    const e: Errors = {};
    const d = reg.idno.replace(/\D/g, '');
    if (!thaiIdOk(d)) e.idno = 'เลขบัตรประชาชนไม่ถูกต้อง (ต้องมี 13 หลักและเลขตรวจสอบถูกต้อง)';
    else if (reg.idno !== fmtId(d)) patch({ idno: fmtId(d) });
    if (!reg.dob || reg.dob > today()) e.dob = 'กรุณาระบุวันเกิดที่ถูกต้อง';
    if (!reg.idImg) e.img = 'กรุณาสแกนบัตรประชาชนด้วยกล้องก่อน';
    setErrors(e);
    if (!Object.keys(e).length) nav.push('/owner/register/dopa');
  };

  return (
    <>
      <OnboardingTop title="ลงทะเบียน" step={1} backHref="/owner/register" />
      <h1 className="t sec">ยืนยันตัวตนด้วยบัตรประชาชน</h1>
      <p className="mut sm ctr">สแกนบัตรด้วยกล้อง ระบบจะกรอกเลขบัตรและวันเกิดให้ ตรวจให้ตรงกับบัตรก่อนไปต่อ</p>
      {reg.idImg ? (
        // eslint-disable-next-line @next/next/no-img-element -- captured data URL
        <img className="idshot" src={reg.idImg} alt="ภาพบัตรประชาชน" />
      ) : (
        <Art name="idCard" width={300} className="idc" alt="ภาพตัวอย่างบัตรประจำตัวประชาชน" preload />
      )}
      <div className={`fld ${errors.img ? 'err' : ''}`.trim()}>
        <button className={reg.idImg ? 'btn ol w' : 'btn w'} onClick={scan}>
          <Icon name="idcard" size={20} /> {reg.idImg ? 'สแกนบัตรใหม่' : 'สแกนบัตรด้วยกล้อง'}
        </button>
        {errors.img && <small className="em">{errors.img}</small>}
      </div>
      <label className={`fld ${errors.idno ? 'err' : ''}`.trim()}>
        <span>
          เลขประจำตัวประชาชน <i>*</i>
        </span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={17}
          value={reg.idno}
          placeholder="x-xxxx-xxxxx-xx-x"
          onChange={(e) => {
            patch({ idno: e.target.value });
            clearErr('idno');
          }}
        />
        {errors.idno && <small className="em">{errors.idno}</small>}
      </label>
      <label className={`fld ${errors.dob ? 'err' : ''}`.trim()}>
        <span>
          วันเดือนปีเกิด <i>*</i>
        </span>
        <input
          type="date"
          max={today()}
          value={reg.dob}
          onChange={(e) => {
            patch({ dob: e.target.value });
            clearErr('dob');
          }}
        />
        {errors.dob && <small className="em">{errors.dob}</small>}
      </label>
      <div className="stk mt">
        <button className="btn w" onClick={next}>
          ตรวจสอบข้อมูลกับ DOPA
        </button>
      </div>
    </>
  );
}
