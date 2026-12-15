'use client';
import { useEffect, useRef, useState } from 'react';
import { SchemaFields } from '@/components/forms/SchemaFields';
import { useFormDraft } from '@/components/forms/useFormDraft';
import { useAppNavigation, useUnsavedChangesGuard } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { useFaceVerification } from '@/components/overlays/useFaceVerification';
import { Callout } from '@/components/ui/Callout';
import { ChoiceButton } from '@/components/ui/ChoiceButton';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { EXTRACT_MS, EXTRACT_STEPS, SAMPLE_FILES, assetIdentity, type ExtractionResult } from '@/data/ai-extraction';
import { ASSET_TYPES } from '@/data/assets';
import { formatErrors, missingPaths } from '@/lib/form-validation';
import { callTool } from '@/mcp/client';
import { unsureCount, type ExtractAssetsInput, type ExtractAssetsOutput } from '@/mcp/tools/document';
import { useDemoStore } from '@/store/demo-store';
import { toast } from '@/store/toast-store';
import type { AssetKey, Ctx, FieldDef } from '@/types/schema';
import { ToolCallInspector } from '../shared/ToolCallInspector';
import { PortfolioSummaryCard } from './components/PortfolioSummaryCard';

type Stage =
  | { name: 'pick' }
  | { name: 'processing'; file: string }
  | { name: 'review'; result: ExtractionResult }
  | { name: 'unreadable'; file: string }
  | { name: 'error'; file: string };

/** Tool_Call context of one scanned file, shared by `callTool` and the inspector. */
const scanContext = (file: string) => 'scan:' + file;

/** "ถ่ายปุ๊บ จัดพอร์ตปั๊บ": scan a document → review the mock AI extraction → save after face check. */
export function AssetScanScreen() {
  const [stage, setStage] = useState<Stage>({ name: 'pick' });
  const [preview, setPreview] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const session = useDemoStore((s) => s.scanSession);
  const clearSession = useDemoStore((s) => s.clearScanSession);
  /** Bumped on every scan and on unmount, so a stale `callTool` result is dropped. */
  const scanToken = useRef(0);

  // Free the previous preview's object URL.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  useEffect(() => () => void scanToken.current++, []);

  // Step-text ticker for the processing visual only; the result comes from `callTool` in `start`.
  const processing = stage.name === 'processing' ? stage.file : null;
  useEffect(() => {
    if (!processing) return;
    setStep(0);
    const ticker = setInterval(() => setStep((i) => Math.min(i + 1, EXTRACT_STEPS.length - 1)), EXTRACT_MS / 3);
    return () => clearInterval(ticker);
  }, [processing]);

  const start = async (file: string, blob?: File) => {
    const token = ++scanToken.current;
    setPreview(blob && blob.type.startsWith('image/') ? URL.createObjectURL(blob) : null);
    setStage({ name: 'processing', file });
    // callTool waits the tool's delay and writes the `ai` audit entry itself.
    const res = await callTool<ExtractAssetsOutput>(
      'document.extract_assets',
      { fileName: file } satisfies ExtractAssetsInput,
      scanContext(file),
    );
    if (token !== scanToken.current) return; // unmounted, restarted or a newer scan
    const out = res.structuredContent;
    if (res.isError || !out) {
      toast('ระบบ AI จำลองขัดข้อง กรุณากรอกเอง', 'bad');
      setStage({ name: 'error', file });
    } else if (out.status === 'ok') {
      setStage({ name: 'review', result: out.result });
    } else {
      setStage({ name: 'unreadable', file });
    }
  };
  const restart = () => {
    scanToken.current++;
    setPreview(null);
    setStage({ name: 'pick' });
  };

  return (
    <Screen title="ถ่ายปุ๊บ จัดพอร์ตปั๊บ" subtitle="สกัดข้อมูลทรัพย์สินจากรูปเอกสาร (AI จำลอง)" backHref="/owner/assets">
      {stage.name === 'pick' && (
        <div className="g2">
          <div className="stk">
            <Picker onPick={start} />
            <Callout tone="info" small>
              เดโม: ยังไม่ได้ส่งรูปให้ AI จริง ทุกรูปที่ถ่ายจะได้ข้อมูลจากเอกสารตัวอย่างเวียนไปทีละใบ (กรมธรรม์ สมุดบัญชี สัญญาเช่าซื้อ โฉนด
              พอร์ตลงทุน) และไม่เก็บรูปต้นฉบับ
            </Callout>
          </div>
          <div className="stk">
            <PortfolioSummaryCard
              title="สรุปพอร์ตจากเอกสารที่สแกน"
              rows={session}
              empty="ยังไม่มีเอกสารที่บันทึกในรอบนี้"
              files={[...new Set(session.map((x) => x.file))]}
            />
            {session.length > 0 && (
              <button className="btn ghost sm" onClick={clearSession}>
                <Icon name="refresh" size={16} /> เริ่มสรุปรอบใหม่
              </button>
            )}
          </div>
        </div>
      )}
      {stage.name === 'processing' && (
        <div className="card ctr" style={{ padding: '32px 16px' }} aria-live="polite">
          {preview && <DocPreview src={preview} />}
          <Spinner />
          <p>
            <b>กำลังประมวลผล</b>
          </p>
          <p className="sm mut">{EXTRACT_STEPS[step]}</p>
          <p className="xs mut">{stage.file}</p>
        </div>
      )}
      {stage.name === 'unreadable' && <Unreadable file={stage.file} onRetake={restart} />}
      {stage.name === 'error' && (
        <Unreadable file={stage.file} onRetake={restart} message="ระบบ AI จำลองขัดข้อง กรุณากรอกเอง" />
      )}
      {stage.name === 'review' && (
        <Review key={stage.result.file} result={stage.result} preview={preview} onDone={restart} onRetake={restart} />
      )}
    </Screen>
  );
}

function Picker({ onPick }: { onPick: (name: string, file?: File) => void }) {
  const [sample, setSample] = useState('');
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) onPick(f.name, f);
  };
  return (
    <div className="card" style={{ margin: 0 }}>
      <div className="row">
        <span className="ico">
          <Icon name="file" size={22} />
        </span>
        <div>
          <b>ถ่ายรูปหรือเลือกไฟล์เอกสาร</b>
          <div className="xs mut">กรมธรรม์ประกันชีวิต · สมุดบัญชี · สัญญาเช่าซื้อรถ · โฉนดที่ดิน · รายงานพอร์ตการลงทุน</div>
        </div>
      </div>
      <div className="stk mt">
        <label className="btn w">
          <Icon name="upload" size={18} /> ถ่ายรูปเอกสาร
          <input type="file" accept="image/*" capture="environment" className="vh" onChange={pick} />
        </label>
        <label className="btn ol w">
          <Icon name="file" size={18} /> เลือกไฟล์จากเครื่อง
          <input type="file" accept="image/*,application/pdf" className="vh" onChange={pick} />
        </label>
      </div>
      <label className="fld mt" style={{ marginBottom: 0 }}>
        <span className="xs mut">หรือใช้ไฟล์ตัวอย่าง (เดโม)</span>
        <div className="row" style={{ gap: 8 }}>
          <select value={sample} onChange={(e) => setSample(e.target.value)} aria-label="ไฟล์ตัวอย่าง">
            <option value="">— เลือกไฟล์ตัวอย่าง —</option>
            {SAMPLE_FILES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <button className="btn sm" disabled={!sample} onClick={() => onPick(sample)}>
            สแกน
          </button>
        </div>
      </label>
      <p className="xs mut" style={{ margin: '10px 0 0' }}>
        <Icon name="lock" size={13} /> AI จะไม่สกัด PIN, Password, CVV หรือ OTP แม้จะปรากฏในรูป
      </p>
    </div>
  );
}

function DocPreview({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local object URL of the user's photo
    <img
      src={src}
      alt="รูปเอกสารที่เลือก"
      width={320}
      height={220}
      style={{
        width: '100%',
        maxWidth: 320,
        height: 'auto',
        borderRadius: 12,
        margin: '0 auto 12px',
        display: 'block',
      }}
    />
  );
}

/** Manual-entry fallback, used when the document is unreadable or the mock AI failed (`message`). */
function Unreadable({
  file,
  onRetake,
  message = 'อ่านเอกสารไม่ได้ กรุณากรอกเอง',
}: {
  file: string;
  onRetake: () => void;
  message?: string;
}) {
  const nav = useAppNavigation();
  return (
    <div className="g2">
      <div className="stk">
        <div className="card" style={{ margin: 0 }}>
          <div className="fhead">
            <DemoBadge />
          </div>
          <Callout tone="error">
            <b>{message}</b>
            <br />
            <span className="xs">{file}</span>
          </Callout>
          <div className="btns stk mt">
            <button className="btn w" onClick={onRetake}>
              <Icon name="refresh" size={18} /> ถ่ายรูปใหม่
            </button>
          </div>
        </div>
        <ToolCallInspector contextId={scanContext(file)} />
      </div>
      <div className="card" style={{ margin: 0 }}>
        <h3>กรอกเองตามหมวด</h3>
        {(Object.entries(ASSET_TYPES) as [AssetKey, (typeof ASSET_TYPES)[AssetKey]][]).map(([key, def]) => (
          <button key={key} className="rowl" onClick={() => nav.push(`/owner/assets/${key}`)}>
            <span className="ico">
              <Icon name={def.ic} size={20} />
            </span>
            <span className="tx">
              <b>{def.n}</b>
            </span>
            <Icon name="right" size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}

type DupChoice = 'replace' | 'skip';

function Review({
  result,
  preview,
  onDone,
  onRetake,
}: {
  result: ExtractionResult;
  preview: string | null;
  onDone: () => void;
  onRetake: () => void;
}) {
  const verify = useFaceVerification();
  const assets = useDemoStore((s) => s.data.assets);
  const save = useDemoStore((s) => s.saveExtractedAssets);
  const initial = useRef<Ctx>(Object.fromEntries(result.entries.map((e, i) => [`e${i}`, e.item]))).current;
  const api = useFormDraft(initial);
  const [dup, setDup] = useState<Record<number, DupChoice>>({});
  const [dupError, setDupError] = useState(false);
  // Leaving the review discards an extraction the owner has not confirmed yet.
  useUnsavedChangesGuard(true);

  const unsure = unsureCount(result);
  const fieldsOf = (i: number): FieldDef[] => {
    const e = result.entries[i];
    return ASSET_TYPES[e.key].fields.map((f) => (f.k && e.flags[f.k] ? { ...f, flag: e.flags[f.k] } : f));
  };
  /** Existing asset with the same account/policy/vehicle, by current draft values. */
  const existingMatch = (i: number) => {
    const key = result.entries[i].key;
    const id = assetIdentity(key, api.draft[`e${i}`] || {});
    if (!id) return null;
    const index = (assets[key] || []).findIndex((x) => assetIdentity(key, x) === id);
    return index < 0 ? null : { index, id, title: ASSET_TYPES[key].title(assets[key][index]) };
  };

  const submit = () => {
    const errors: Record<string, string> = {};
    result.entries.forEach((_, i) => {
      if (existingMatch(i) && dup[i] === 'skip') return;
      Object.assign(errors, formatErrors(fieldsOf(i), api.draft[`e${i}`], `e${i}`));
      missingPaths(fieldsOf(i), api.draft[`e${i}`], `e${i}`).forEach((p) => (errors[p] = 'จำเป็นต้องกรอก'));
    });
    const undecided = result.entries.some((_, i) => existingMatch(i) && !dup[i]);
    setDupError(undecided);
    if (Object.keys(errors).length || undecided) {
      api.setErrors(errors);
      toast(undecided ? 'กรุณาเลือกว่าจะแทนที่หรือข้ามรายการที่ซ้ำ' : 'กรุณาตรวจและแก้ไขข้อมูลให้ถูกต้อง', 'bad');
      setTimeout(
        () => document.querySelector('.fld.err, .dupq')?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
        60,
      );
      return;
    }
    let skipped = 0;
    const rows = result.entries.flatMap((e, i) => {
      const match = existingMatch(i);
      if (match && dup[i] === 'skip') {
        skipped++;
        return [];
      }
      const item = api.draft[`e${i}`];
      return [{ key: e.key, item, identity: assetIdentity(e.key, item), replaceIndex: match ? match.index : null }];
    });
    verify(`บันทึกทรัพย์สินจากเอกสาร “${result.file}”`, () => {
      save(result.file, rows, skipped);
      onDone();
    });
  };

  return (
    <>
      <div className="fhead">
        <DemoBadge />
        <span className="xs mut">
          <Icon name="file" size={13} /> {result.file}
        </span>
      </div>
      <div className="g2">
        <div className="stk">
          {preview && (
            <div className="card ctr" style={{ margin: 0 }}>
              <DocPreview src={preview} />
            </div>
          )}
          <Callout tone={unsure ? 'warn' : 'ok'}>
            AI สกัดได้ {result.entries.length} รายการ
            {unsure ? (
              <>
                {' '}
                · มี <b>{unsure} ช่องที่ AI ไม่มั่นใจ</b> (ไฮไลต์สีส้ม) กรุณาตรวจก่อนบันทึก
              </>
            ) : (
              ' · กรุณาตรวจข้อมูลก่อนบันทึก'
            )}
          </Callout>
          {result.warnings.map((w, i) => (
            <Callout key={i} tone={w.tone} icon={w.tone === 'error' ? 'lock' : 'alert'}>
              {w.text}
            </Callout>
          ))}
          <p className="xs mut" style={{ margin: 0 }}>
            ข้อมูลยังไม่ถูกบันทึกจนกว่าคุณจะกด “ยืนยันและบันทึก” และยืนยันตัวตนด้วยใบหน้า
          </p>
          <ToolCallInspector contextId={scanContext(result.file)} />
        </div>
        <div className="stk">
          {result.entries.map((e, i) => {
            const match = existingMatch(i);
            const def = ASSET_TYPES[e.key];
            return (
              <div className="card" style={{ margin: 0 }} key={i}>
                <div className="row" style={{ marginBottom: 12 }}>
                  <span className="ico">
                    <Icon name={def.ic} size={20} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <span className="xs mut">หมวดที่ AI จัดให้</span>
                    <b style={{ display: 'block' }}>{def.n}</b>
                  </div>
                  <DemoBadge />
                </div>
                {match && (
                  <div className={`dupq ${dupError && !dup[i] ? 'err' : ''}`.trim()} style={{ marginBottom: 12 }}>
                    <Callout tone="warn" small>
                      มีรายการนี้อยู่แล้ว: <b>{match.title}</b> ต้องการทำอย่างไร
                    </Callout>
                    <div className="opts mt" role="radiogroup">
                      <ChoiceButton
                        kind="radio"
                        selected={dup[i] === 'replace'}
                        onClick={() => setDup({ ...dup, [i]: 'replace' })}
                      >
                        แทนที่รายการเดิม
                      </ChoiceButton>
                      <ChoiceButton
                        kind="radio"
                        selected={dup[i] === 'skip'}
                        onClick={() => setDup({ ...dup, [i]: 'skip' })}
                      >
                        ข้าม (ไม่บันทึกซ้ำ)
                      </ChoiceButton>
                    </div>
                  </div>
                )}
                {!(match && dup[i] === 'skip') && (
                  <form className="fgrid" onSubmit={(ev) => ev.preventDefault()}>
                    <SchemaFields fields={fieldsOf(i)} ctx={api.draft[`e${i}`]} api={api} prefix={`e${i}`} />
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="actbar">
        <button className="btn ol" onClick={onRetake}>
          <Icon name="refresh" size={18} /> ถ่ายใหม่
        </button>
        <span className="sp" />
        <button className="btn" onClick={submit}>
          <Icon name="face" size={19} /> ยืนยันและบันทึก
        </button>
      </div>
    </>
  );
}
