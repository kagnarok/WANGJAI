'use client';

import { useEffect, useState } from 'react';
import { FaceScan } from './FaceScan';
import { faceErrorText } from '@/lib/face/errors';
import { faPrefetch } from '@/lib/face/loaders';
import { matchFace } from '@/lib/face/match';
import { Callout } from '@/components/ui/Callout';
import { DigitInput } from '@/components/ui/DigitInput';
import { FaceIllustration } from '@/components/ui/Illustrations';
import { Icon } from '@/components/ui/Icon';
import { DEMO_OTP } from '@/config/status';
import { maskPhone } from '@/lib/identity';
import { uid } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { useSimStore } from '@/store/sim-store';
import { toast } from '@/store/toast-store';
import { useOverlay } from './OverlayProvider';

type Mode = 'intro' | 'scan' | 'fail' | 'mfa' | 'manual';

const MAX_FACE_ATTEMPTS = 3;
/** Delay of a scan whose result is forced by the test hook. */
const FORCED_SCAN_MS = 2700;

interface FaceVerificationProps {
  /** Shown to the user and written to the audit log. */
  reason: string;
  /** Runs only after verification succeeds (face or MFA). */
  onPass: () => void;
}

/** Face Recognition + Liveness, with MFA and manual-review fallbacks (FR-SEC-01..07). */
export function FaceVerification({ reason, onPass }: FaceVerificationProps) {
  const { closeSheet } = useOverlay();
  const log = useDemoStore((s) => s.log);
  const faceTpl = useDemoStore((s) => s.faceTpl);
  const setFaceTemplate = useDemoStore((s) => s.setFaceTemplate);
  const phone = useDemoStore((s) => s.data.personal.phone as string);

  const [mode, setMode] = useState<Mode>('intro');
  const [fails, setFails] = useState(0);
  const [failReason, setFailReason] = useState('');
  const [camError, setCamError] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [ref, setRef] = useState('');

  const pass = () => {
    closeSheet();
    onPass();
  };

  const cancel = () => {
    closeSheet();
    toast('ยังไม่ได้บันทึกการเปลี่ยนแปลง');
  };

  useEffect(() => {
    faPrefetch();
  }, []);

  const first = !faceTpl;
  const onScanSuccess = (descs: number[][]) => {
    if (!faceTpl) {
      setFaceTemplate(descs.slice(0, 4));
      log('เจ้าของบัญชี', 'auth', 'ยืนยันตัวตน: Face Recognition + Liveness — ผ่าน (ตั้งเป็นใบหน้าอ้างอิง)', reason);
      pass();
      return;
    }
    const r = matchFace(descs, faceTpl);
    if (r.pass) {
      log(
        'เจ้าของบัญชี',
        'auth',
        `ยืนยันตัวตน: Face Recognition + Liveness — ผ่าน (ระยะห่างใบหน้า ${r.max.toFixed(2)})`,
        reason,
      );
      pass();
      return;
    }
    setFails((n) => n + 1);
    setFailReason(r.error ?? 'ใบหน้าไม่ตรง');
    log(
      'เจ้าของบัญชี',
      'auth',
      `ยืนยันตัวตน: Face Recognition — ไม่ผ่าน (${r.error}, ระยะห่าง ${r.min.toFixed(2)}–${r.max.toFixed(2)}) ไม่บันทึกข้อมูล`,
      reason,
    );
    setMode('fail');
  };
  // Camera or model problems are not counted as a failed attempt.
  const onScanFail = (code: string) => {
    setCamError(faceErrorText(code));
    log('เจ้าของบัญชี', 'auth', `ยืนยันตัวตนด้วยใบหน้า — ไม่สำเร็จ (${code || 'error'})`);
    setMode('intro');
  };
  // A result forced through the test hook (`window.__wangjai.setFace`) skips the camera.
  const forced = mode === 'scan' ? useSimStore.getState().face : null;
  useEffect(() => {
    if (!forced) return;
    const t = setTimeout(() => {
      if (forced === 'pass') {
        log('เจ้าของบัญชี', 'auth', 'ยืนยันตัวตน: Face Recognition + Liveness — ผ่าน (ผลจำลอง)', reason);
        pass();
        return;
      }
      setFails((n) => n + 1);
      setFailReason('ผลจำลอง: ใบหน้าไม่ตรง');
      log('เจ้าของบัญชี', 'auth', 'ยืนยันตัวตน: Face Recognition — ไม่ผ่าน (ผลจำลอง) ไม่บันทึกข้อมูล', reason);
      setMode('fail');
    }, FORCED_SCAN_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forced, mode]);

  // Escape cancels, except while a scan is running.
  useEffect(() => {
    if (mode === 'scan') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeSheet();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mode, closeSheet]);

  const confirmOtp = () => {
    if (otp === DEMO_OTP) {
      log('เจ้าของบัญชี', 'auth', 'ยืนยันตัวตนสำรองด้วย OTP (MFA) — ผ่าน', reason);
      pass();
    } else {
      setOtpError('รหัสไม่ถูกต้อง');
      log('เจ้าของบัญชี', 'auth', 'ยืนยันตัวตนสำรองด้วย OTP (MFA) — ไม่ผ่าน');
    }
  };

  const requestManual = () => {
    const id = 'MV-' + uid().toUpperCase();
    setRef(id);
    log('เจ้าของบัญชี', 'auth', `ส่งคำขอ Manual Verification ${id} — การแก้ไขยังไม่ถูกบันทึก`);
    setMode('manual');
  };

  if (mode === 'intro' || mode === 'scan') {
    return (
      <>
        <h3>ยืนยันตัวตนด้วยใบหน้า</h3>
        <p className="sub">
          Face Recognition + Liveness Detection
          <br />
          {reason}
        </p>
        {first && <Callout tone="info">บัญชีนี้ยังไม่มีใบหน้าที่ลงทะเบียน ระบบจะใช้ใบหน้าที่สแกนครั้งนี้เป็นใบหน้าอ้างอิง</Callout>}
        {mode === 'scan' && forced ? (
          <>
            <div className="facebox scan">
              <FaceIllustration />
              <div className="ln" />
            </div>
            <p className="ctr sm">กำลังเปรียบเทียบกับใบหน้าที่ลงทะเบียน… (ผลจำลอง)</p>
          </>
        ) : mode === 'scan' ? (
          <FaceScan mode="verify" first={first} onSuccess={onScanSuccess} onFail={onScanFail} />
        ) : (
          <>
            <div className="facebox">
              <FaceIllustration />
              <div className="ln" />
            </div>
            <p className="ctr sm">จัดใบหน้าให้อยู่ในกรอบ อยู่ในที่มีแสงเพียงพอ</p>
            {camError && <Callout tone="error">{camError}</Callout>}
          </>
        )}
        <div className="btns">
          {mode === 'intro' && (
            <button
              className="btn w"
              onClick={() => {
                setCamError('');
                setMode('scan');
              }}
            >
              <Icon name="face" size={20} /> {camError ? 'ลองอีกครั้ง' : 'เริ่มสแกนใบหน้า'}
            </button>
          )}
          <button className={mode === 'scan' ? 'btn ghost w' : 'btn ol w'} onClick={cancel}>
            ยกเลิก (ยังไม่บันทึก)
          </button>
        </div>
      </>
    );
  }
  if (mode === 'fail') {
    const left = MAX_FACE_ATTEMPTS - fails;
    return (
      <>
        <div className="big-no">
          <Icon name="x" size={40} />
        </div>
        <h3>ยืนยันตัวตนไม่ผ่าน</h3>
        <p className="sub">ไม่สามารถยืนยันตัวตนได้ในครั้งนี้ กรุณาตรวจแสง ตำแหน่งใบหน้า และถอดสิ่งที่บดบังใบหน้า</p>
        {failReason && (
          <p className="ctr">
            <span className="chip c-bad">{failReason}</span>
          </p>
        )}
        <Callout tone="error" icon="lock">
          <b>ยังไม่ได้บันทึกการเปลี่ยนแปลง</b> ข้อมูลที่แก้ไขยังอยู่ในหน้าจอ และจะบันทึกได้เมื่อยืนยันตัวตนสำเร็จ
        </Callout>
        <div className="btns">
          <button className="btn w" disabled={left <= 0} onClick={() => setMode('scan')}>
            <Icon name="refresh" size={18} /> ลองสแกนอีกครั้ง {left > 0 ? `(เหลือ ${left} ครั้ง)` : '(ครบจำนวนครั้ง)'}
          </button>
          <button className="btn ol w" onClick={() => setMode('mfa')}>
            <Icon name="mobile" size={18} /> ยืนยันด้วยรหัส OTP (MFA)
          </button>
          <button className="btn ol w" onClick={requestManual}>
            <Icon name="users" size={18} /> ขอตรวจสอบโดยเจ้าหน้าที่ (Manual)
          </button>
          <button className="btn ghost w" onClick={cancel}>
            ยกเลิก
          </button>
        </div>
        <p className="wm">Open Decision: กรณี FR ไม่ผ่าน จะให้ใช้ MFA ได้ทันที หรือต้อง Manual ก่อน — เดโมแสดงทั้งสองทาง</p>
      </>
    );
  }

  if (mode === 'mfa') {
    return (
      <>
        <div className="big-ok" style={{ background: 'var(--soft)', color: 'var(--p)' }}>
          <Icon name="mobile" size={38} />
        </div>
        <h3>ยืนยันด้วยรหัส OTP</h3>
        <p className="sub">ส่งรหัส 6 หลักไปที่ {maskPhone(phone)} (จำลอง)</p>
        <DigitInput
          value={otp}
          onChange={(v) => {
            setOtp(v);
            setOtpError('');
          }}
          error={!!otpError}
          autoFocus
          onEnter={confirmOtp}
        />
        <p className="ctr xs mut mt">
          รหัสจำลองสำหรับเดโม: <b>{DEMO_OTP}</b>
        </p>
        {otpError && (
          <p className="ctr sm" style={{ color: 'var(--bad)' }}>
            {otpError}
          </p>
        )}
        <div className="btns">
          <button className="btn w" onClick={confirmOtp}>
            ยืนยันรหัส
          </button>
          <button className="btn ol w" onClick={() => setMode('fail')}>
            ย้อนกลับ
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="big-ok" style={{ background: 'var(--blueb)', color: 'var(--blue)' }}>
        <Icon name="send" size={36} />
      </div>
      <h3>ส่งคำขอตรวจสอบแล้ว</h3>
      <p className="sub">เลขอ้างอิง {ref} · เจ้าหน้าที่จะติดต่อกลับตามช่องทางที่ลงทะเบียนไว้</p>
      <Callout tone="warn">
        การแก้ไขครั้งนี้ <b>ยังไม่ถูกบันทึก</b> จนกว่าการตรวจสอบจะเสร็จ
      </Callout>
      <div className="btns">
        <button className="btn w" onClick={closeSheet}>
          กลับไปหน้าแก้ไข
        </button>
      </div>
    </>
  );
}
