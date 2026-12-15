'use client';
import { useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { FL_CENTER, FL_LBL, type Challenge } from '@/lib/face/constants';
import { faDesc, faInit, flInit, type Landmarker } from '@/lib/face/loaders';
import { flFeatures, flStep, newLivenessState, type FaceFeatures, type LivenessState } from '@/lib/face/liveness';

export type FaceScanMode = 'enroll' | 'verify';

interface FaceScanProps {
  mode: FaceScanMode;
  /** Verify with no template yet: the scan becomes the template (full 3-step challenge). */
  first?: boolean;
  /** Descriptors collected after the liveness challenges (camera is already stopped). */
  onSuccess: (descs: number[][]) => void;
  /** Failure code: DOMException name, 'noframes', 'timeout', 'model' or 'unsupported' (camera is already stopped). */
  onFail: (code: string) => void;
}

interface Session {
  mode: FaceScanMode;
  first: boolean;
  stream: MediaStream;
  v: HTMLVideoElement;
  lm: Landmarker;
  st: LivenessState;
  desc: { d: number[]; t: number }[];
  lastD: number;
  dbusy: boolean;
  doneAt: number;
  t0: number;
  tStep: number;
  busy: boolean;
  lastTs: number;
  timer: ReturnType<typeof setInterval>;
}

const STEP_TIMEOUT_MS = 20000;
const NO_FRAMES_MS = 8000;
const TICK_MS = 66;

/** Camera + liveness (blink, turn left/right) + descriptor capture. Client-only; the camera is released on every exit. */
export function FaceScan({ mode, first = false, onSuccess, onFail }: FaceScanProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cbs = useRef({ onSuccess, onFail });
  useEffect(() => {
    cbs.current = { onSuccess, onFail };
  });
  const [hint, setHint] = useState('กำลังเปิดกล้อง…');
  const [step, setStep] = useState(0);
  const [steps, setSteps] = useState<Challenge[]>([]);
  const [framed, setFramed] = useState(false);
  const [busy, setBusy] = useState<{ title: string; sub: string } | null>(null);

  useEffect(() => {
    let gen = 0;
    let S: Session | null = null;
    let finished = false;
    const v = videoRef.current;
    if (!v) return;

    const stop = () => {
      if (S) {
        clearInterval(S.timer);
        S.stream.getTracks().forEach((t) => t.stop());
        S = null;
      }
      v.srcObject = null;
    };
    const fail = (code: string) => {
      if (finished) return;
      finished = true;
      gen++;
      stop();
      cbs.current.onFail(code);
    };
    const finish = (s: Session) => {
      finished = true;
      gen++;
      const descs = s.desc.map((x) => x.d);
      stop();
      cbs.current.onSuccess(descs);
    };

    const tick = () => {
      const s = S;
      if (!s || s.busy) return;
      const now = Date.now();
      if (!s.v.videoWidth) {
        if (now - s.t0 > NO_FRAMES_MS) fail('noframes');
        return;
      }
      s.busy = true;
      try {
        const ts = Math.max(performance.now(), s.lastTs + 1);
        s.lastTs = ts;
        const feat = flFeatures(s.lm.detectForVideo(s.v, ts));
        const f = feat as FaceFeatures;
        const prev = s.st.i;
        let h = flStep(s.st, f);
        const done = s.st.i >= s.st.steps.length;
        if (s.st.i !== prev) {
          s.tStep = now;
          setStep(s.st.i);
        }
        if (done && !s.doneAt) s.doneAt = now;
        // Descriptors are sampled while the face is frontal and well framed; at least one must come after the last
        // challenge so the same person does both.
        if (f.n === 1 && Math.abs(f.yaw) < FL_CENTER && f.w >= 0.28 && f.w <= 0.85 && !s.dbusy && now - s.lastD > 600 && s.desc.length < 6) {
          s.lastD = now;
          s.dbusy = true;
          const t = now;
          Promise.resolve((window.__faDesc || faDesc)(s.v))
            .then((d) => {
              if (d && S === s) s.desc.push({ d, t });
            })
            .catch(() => {})
            .finally(() => {
              s.dbusy = false;
            });
        }
        if (done) {
          const need = s.mode === 'enroll' || s.first ? 3 : 2;
          if (s.desc.length >= need && s.desc.some((x) => x.t >= s.doneAt)) {
            finish(s);
            return;
          }
          h = 'มองกล้องตรง ๆ ค้างไว้สักครู่…';
          setBusy({
            title: s.mode === 'enroll' || s.first ? 'กำลังบันทึกใบหน้า…' : 'กำลังเทียบใบหน้ากับที่ลงทะเบียน…',
            sub: `มองกล้องตรง ๆ ค้างไว้ · ${Math.min(s.desc.length, need)}/${need}`,
          });
        }
        if (now - s.tStep > STEP_TIMEOUT_MS) {
          fail('timeout');
          return;
        }
        setHint(h);
        setFramed(f.n === 1);
      } catch {
        fail('model');
      } finally {
        s.busy = false;
      }
    };

    const start = async () => {
      const my = ++gen;
      const alive = () => my === gen && !finished;
      if (!navigator.mediaDevices?.getUserMedia) {
        fail('unsupported');
        return;
      }
      setHint('กำลังเปิดกล้อง…');
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
      } catch (err) {
        if (alive()) fail((err as DOMException)?.name || 'error');
        return;
      }
      if (!alive()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      v.srcObject = stream;
      v.play().catch(() => {});
      setHint('กำลังโหลดตัวตรวจจับใบหน้า…');
      setBusy({ title: 'กำลังโหลดตัวตรวจจับใบหน้า…', sub: 'ครั้งแรกอาจใช้เวลาสักครู่' });
      let lm: Landmarker;
      try {
        [lm] = await Promise.all([
          window.__flStub ? Promise.resolve({ detectForVideo: window.__flStub } as Landmarker) : flInit(),
          window.__faDesc ? Promise.resolve() : faInit(),
        ]);
      } catch {
        stream.getTracks().forEach((t) => t.stop());
        if (alive()) fail('model');
        return;
      }
      if (!alive()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const now = Date.now();
      const list: Challenge[] =
        mode === 'enroll' || first ? ['blink', 'left', 'right'] : ['blink', Math.random() < 0.5 ? 'left' : 'right'];
      setSteps(list);
      setStep(0);
      setBusy(null);
      S = {
        mode,
        first,
        stream,
        v,
        lm,
        st: newLivenessState(list),
        desc: [],
        lastD: 0,
        dbusy: false,
        doneAt: 0,
        t0: now,
        tStep: now,
        busy: false,
        lastTs: 0,
        timer: setInterval(tick, TICK_MS),
      };
    };

    // Release the camera while the page is hidden; restart the steps when it is shown again.
    const onVis = () => {
      if (finished) return;
      if (document.hidden) {
        gen++;
        stop();
      } else if (!S) {
        void start();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    if (!document.hidden) void start();
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      finished = true;
      gen++;
      stop();
    };
  }, [mode, first]);

  const verify = mode === 'verify';
  const allDone = steps.length > 0 && step >= steps.length;
  return (
    <>
      <p className="sub fs-hint" aria-live="polite">
        {hint}
      </p>
      <div className="fs-cam">
        <video ref={videoRef} playsInline muted autoPlay />
        <div className={`fs-guide ${framed ? 'ok' : ''}`.trim()} />
        {busy && (
          <div className="fs-busy" role="status" aria-live="polite">
            <Spinner />
            <b>{busy.title}</b>
            <span className="xs">{busy.sub}</span>
          </div>
        )}
      </div>
      <div className="filt fs-steps">
        {steps.map((k, i) => (
          <span key={i} className={`chip ${i < step ? 'c-ok' : i === step ? 'c-p' : ''}`.trim()}>
            {i < step ? '✓' : i + 1}. {FL_LBL[k]}
          </span>
        ))}
        {verify && steps.length > 0 && (
          <span className={`chip ${allDone ? 'c-p' : ''}`.trim()}>
            {allDone ? '' : `${steps.length + 1}. `}เทียบกับใบหน้าที่ลงทะเบียน{allDone ? '…' : ''}
          </span>
        )}
      </div>
    </>
  );
}
