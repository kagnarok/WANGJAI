'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { readIdCard, ocrInit, type IdOcrResult } from '@/lib/id-ocr';
import { fmtDob, fmtId } from '@/lib/thai-id';

export interface IdScanOutcome {
  img: string;
  /** Result when OCR finished before the user confirmed, else null. */
  result: IdOcrResult | null;
  /** Resolves when a still-running OCR finishes (null if cancelled). */
  pending: Promise<IdOcrResult | null> | null;
}

interface Props {
  onConfirm: (o: IdScanOutcome) => void;
  onCancel: () => void;
}

type Mode = { k: 'scan' } | { k: 'fail'; name: string } | { k: 'review' };

const RATIO = 1.586;
const TICK_MS = 130;
const NO_FRAME_MS = 8000;
const PASS_NEEDED = 7;
const TH = 14;

const FAIL_MSG = (name: string): string =>
  name === 'NotAllowedError'
    ? 'ไม่ได้รับอนุญาตให้ใช้กล้อง กรุณาอนุญาตการใช้กล้องสำหรับเว็บนี้ในการตั้งค่าเบราว์เซอร์ แล้วกด “ลองอีกครั้ง”'
    : name === 'NotFoundError'
      ? 'ไม่พบกล้องบนอุปกรณ์นี้'
      : ['NotReadableError', 'AbortError', 'noframes'].includes(name)
        ? 'กล้องไม่ส่งภาพ อาจมีแอปหรือแท็บอื่นใช้กล้องอยู่ ปิดแอปหรือแท็บนั้นแล้วกด “ลองอีกครั้ง”'
        : `เปิดกล้องไม่สำเร็จ (${name || 'error'})`;

/** Guide box in video pixels (object-fit: cover) and as fractions of the on-screen box. */
function geom(box: HTMLElement | null, vw: number, vh: number) {
  const W = box ? box.clientWidth : vw;
  const H = box ? box.clientHeight : vh;
  const gw = Math.min(0.86 * W, 0.86 * H * RATIO);
  const gh = gw / RATIO;
  const gx = (W - gw) / 2;
  const gy = (H - gh) / 2;
  const k = Math.max(W / vw, H / vh);
  const ox = (W - vw * k) / 2;
  const oy = (H - vh * k) / 2;
  return { x: (gx - ox) / k, y: (gy - oy) / k, w: gw / k, h: gh / k, bx: gx / W, by: gy / H, bw: gw / W, bh: gh / H };
}

/** Edge test on a downscaled frame: all four guide sides have strong gradients and the inside has texture. */
function cardInGuide(g: Float32Array, W: number, H: number, k: number, gd: ReturnType<typeof geom>): boolean {
  const L = Math.round(gd.x * k);
  const T = Math.round(gd.y * k);
  const R = Math.round((gd.x + gd.w) * k);
  const B = Math.round((gd.y + gd.h) * k);
  const gx = (x: number, y: number) => Math.abs(g[y * W + x + 1] - g[y * W + x - 1]);
  const gy = (x: number, y: number) => Math.abs(g[(y + 1) * W + x] - g[(y - 1) * W + x]);
  const inb = (x: number, y: number) => x >= 1 && y >= 1 && x < W - 1 && y < H - 1;
  const side = (horiz: boolean, pos: number) => {
    let best = 0;
    const a = horiz ? L : T;
    const b = horiz ? R : B;
    const len = b - a;
    const s0 = a + Math.round(len * 0.12);
    const s1 = b - Math.round(len * 0.12);
    for (let o = -4; o <= 4; o++) {
      let n = 0;
      let m = 0;
      for (let t = s0; t <= s1; t++) {
        const x = horiz ? t : pos + o;
        const y = horiz ? pos + o : t;
        if (!inb(x, y)) continue;
        m++;
        if ((horiz ? gy(x, y) : gx(x, y)) > TH) n++;
      }
      if (m && n / m > best) best = n / m;
    }
    return best;
  };
  const sc = [side(true, T), side(true, B), side(false, L), side(false, R)];
  let tn = 0;
  let tm = 0;
  for (let y = T + 6; y < B - 6; y += 2)
    for (let x = L + 6; x < R - 6; x += 2) {
      if (!inb(x, y)) continue;
      tm++;
      if (gx(x, y) > TH || gy(x, y) > TH) tn++;
    }
  const tex = tm ? tn / tm : 0;
  return sc.every((f) => f > 0.6) && tex > 0.05 && tex < 0.6;
}

/** Camera sheet: auto-captures a Thai ID card, reads it on device, then asks the user to confirm. */
export function IdCardScanner({ onConfirm, onCancel }: Props) {
  const [mode, setMode] = useState<Mode>({ k: 'scan' });
  const [attempt, setAttempt] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [hint, setHint] = useState(false);
  const [img, setImg] = useState('');
  const [ocr, setOcr] = useState<IdOcrResult | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<() => void>(() => {});
  const job = useRef<{ dead: boolean; p: Promise<IdOcrResult | null> | null; done: boolean }>({
    dead: false,
    p: null,
    done: false,
  });
  const confirmed = useRef(false);

  const killJob = () => {
    job.current.dead = true;
  };

  // page hidden: release the camera; visible again: reopen it
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // unmount without confirming: drop the OCR job
  useEffect(
    () => () => {
      if (!confirmed.current) job.current.dead = true;
    },
    [],
  );

  useEffect(() => {
    if (mode.k !== 'scan' || hidden) return;
    let live = true;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = undefined;
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
    };
    if (!navigator.mediaDevices?.getUserMedia) {
      setMode({ k: 'fail', name: 'unsupported' });
      return;
    }
    ocrInit().catch(() => {});
    const canvas = document.createElement('canvas');
    const t0 = Date.now();
    let ok = 0;
    const capture = () => {
      const v = videoRef.current;
      if (!v || !v.videoWidth) return;
      const gd = geom(boxRef.current, v.videoWidth, v.videoHeight);
      const c = document.createElement('canvas');
      c.width = Math.round(gd.w);
      c.height = Math.round(gd.h);
      c.getContext('2d')!.drawImage(v, gd.x, gd.y, gd.w, gd.h, 0, 0, c.width, c.height);
      stop();
      const j = { dead: false, p: null as Promise<IdOcrResult | null> | null, done: false };
      job.current = j;
      j.p = readIdCard(c, () => j.dead).then((r) => {
        if (!j.dead && r) {
          j.done = true;
          setOcr(r);
        }
        return r;
      });
      setOcr(null);
      setImg(c.toDataURL('image/jpeg', 0.9));
      setMode({ k: 'review' });
    };
    capRef.current = capture;
    const tick = () => {
      const v = videoRef.current;
      if (!v || !stream) return;
      if (!v.videoWidth) {
        if (Date.now() - t0 > NO_FRAME_MS) {
          stop();
          setMode({ k: 'fail', name: 'noframes' });
        }
        return;
      }
      const gd = geom(boxRef.current, v.videoWidth, v.videoHeight);
      const el = guideRef.current;
      if (el) {
        el.style.left = gd.bx * 100 + '%';
        el.style.top = gd.by * 100 + '%';
        el.style.width = gd.bw * 100 + '%';
        el.style.height = gd.bh * 100 + '%';
      }
      const W = 240;
      const H = Math.round((W * v.videoHeight) / v.videoWidth);
      const k = W / v.videoWidth;
      canvas.width = W;
      canvas.height = H;
      const x = canvas.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(v, 0, 0, W, H);
      const px = x.getImageData(0, 0, W, H).data;
      const g = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) g[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
      const pass = cardInGuide(g, W, H, k, gd);
      ok = pass ? ok + 1 : Math.max(0, ok - 2);
      setHint(pass);
      if (ok >= PASS_NEEDED) capture();
    };
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        const v = videoRef.current;
        if (!live || !v) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        v.srcObject = s;
        // play() can stay pending when no frames arrive; the tick watches for frames instead
        v.play().catch(() => {});
        timer = setInterval(tick, TICK_MS);
      } catch (err) {
        if (live) setMode({ k: 'fail', name: (err as { name?: string })?.name || 'error' });
      }
    })();
    return () => {
      live = false;
      stop();
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [mode.k, attempt, hidden]);

  const retry = useCallback(() => {
    killJob();
    setHint(false);
    setMode({ k: 'scan' });
    setAttempt((a) => a + 1);
  }, []);

  const cancel = () => {
    killJob();
    onCancel();
  };

  const confirm = () => {
    confirmed.current = true;
    const j = job.current;
    onConfirm({ img, result: j.done ? ocr : null, pending: j.done ? null : j.p });
  };

  if (mode.k === 'fail')
    return (
      <>
        <h3>สแกนบัตรประชาชน</h3>
        <div className="bx e mt">
          <Icon name="alert" size={18} />
          <span>
            {mode.name === 'unsupported' ? 'เบราว์เซอร์นี้ใช้กล้องไม่ได้ (ต้องเปิดผ่าน https หรือ localhost)' : FAIL_MSG(mode.name)}
          </span>
        </div>
        <div className="btns">
          <button className="btn w" onClick={retry}>
            ลองอีกครั้ง
          </button>
          <button className="btn ghost w" onClick={cancel}>
            ยกเลิก
          </button>
        </div>
      </>
    );

  if (mode.k === 'review') {
    const st = !ocr ? 'read' : ocr.status === 'error' ? 'error' : 'done';
    const got: string[] = [];
    const miss: string[] = [];
    if (ocr?.no) got.push(`เลขบัตรประชาชน ${fmtId(ocr.no)}`);
    else miss.push('เลขบัตร');
    if (ocr?.dob) got.push(`วันเกิด ${fmtDob(ocr.dob)}`);
    else miss.push('วันเกิด');
    return (
      <>
        <h3>ตรวจสอบภาพบัตร</h3>
        <p className="sub">เลขบัตรและข้อมูลต้องอ่านได้ชัดเจน ไม่สะท้อนแสง</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- captured data URL */}
        <img className="idrv" src={img} alt="ภาพบัตรประชาชน" />
        {st === 'read' && (
          <div className="bx i mt">
            <div className="spin" />
            <span>กำลังอ่านเลขบัตรและวันเกิด… กด “ใช้ภาพนี้” ได้เลย ระบบจะกรอกให้เมื่ออ่านเสร็จ</span>
          </div>
        )}
        {st === 'error' && (
          <div className="bx w mt">
            <Icon name="alert" size={18} />
            <span>โหลดตัวอ่านบัตรไม่สำเร็จ ตรวจการเชื่อมต่ออินเทอร์เน็ต หรือใช้ภาพนี้แล้วกรอกเอง</span>
          </div>
        )}
        {st === 'done' && !got.length && (
          <div className="bx w mt">
            <Icon name="alert" size={18} />
            <span>ไม่พบเลขบัตรและวันเกิดในภาพ ภาพอาจไม่ชัดหรือไม่ใช่บัตรประชาชน ถ่ายใหม่ หรือใช้ภาพนี้แล้วกรอกเอง</span>
          </div>
        )}
        {st === 'done' && got.length > 0 && (
          <>
            <div className="bx o mt">
              <Icon name="check" size={18} />
              <span>
                พบ
                {ocr?.no && (
                  <>
                    เลขบัตรประชาชน <b>{fmtId(ocr.no)}</b>
                  </>
                )}
                {ocr?.no && ocr?.dob && ' และ '}
                {ocr?.dob && (
                  <>
                    วันเกิด <b>{fmtDob(ocr.dob)}</b>
                  </>
                )}{' '}
                ตรวจให้ตรงกับบัตร แล้วกด “ใช้ภาพนี้” ระบบจะกรอกให้
              </span>
            </div>
            {miss.length > 0 && (
              <div className="bx w mt">
                <Icon name="alert" size={18} />
                <span>อ่าน{miss.join('และ')}จากภาพไม่ได้ ถ่ายใหม่ หรือกรอกเองหลังกด “ใช้ภาพนี้”</span>
              </div>
            )}
          </>
        )}
        <div className="btns">
          <button className="btn w" onClick={confirm}>
            ใช้ภาพนี้
          </button>
          <button className="btn ol w" onClick={retry}>
            ถ่ายใหม่
          </button>
          <button className="btn ghost w" onClick={cancel}>
            ยกเลิก
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h3>สแกนบัตรประชาชน</h3>
      <p className="sub">{hint ? 'ตรวจพบบัตร ถือนิ่ง ๆ…' : 'วางบัตรให้พอดีกรอบ ถือนิ่ง ๆ ระบบจะจับภาพให้อัตโนมัติ'}</p>
      <div className="idv" ref={boxRef}>
        <video ref={videoRef} playsInline muted autoPlay />
        <div className={`idg ${hint ? 'ok' : ''}`.trim()} ref={guideRef} />
      </div>
      <div className="btns">
        <button className="btn w" onClick={() => capRef.current()}>
          <Icon name="idcard" size={20} /> ถ่ายภาพเอง
        </button>
        <button className="btn ghost w" onClick={cancel}>
          ยกเลิก
        </button>
      </div>
    </>
  );
}
