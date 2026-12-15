'use client';

import { useState, type ReactNode } from 'react';
import { SchemaFields } from '@/components/forms/SchemaFields';
import { useFormDraft } from '@/components/forms/useFormDraft';
import { useAppNavigation, useUnsavedChangesGuard } from '@/components/layout/NavigationGuard';
import { useFaceVerification } from '@/components/overlays/useFaceVerification';
import { Icon } from '@/components/ui/Icon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StatusChip } from '@/components/ui/Chip';
import { fillPercent, formatErrors, missingPaths } from '@/lib/form-validation';
import { formatDateTime } from '@/lib/format';
import { toast } from '@/store/toast-store';
import type { HistoryEntry } from '@/types/domain';
import type { Ctx, FieldDef } from '@/types/schema';

interface RecordFormProps {
  /** Names the record in the face-check prompt: `บันทึก “{title}”`. */
  title: string;
  fields: FieldDef[];
  initial: Ctx;
  /** Where "cancel" and a successful save return to. */
  backHref: string;
  /** Called once the owner has passed identity verification. */
  onCommit: (draft: Ctx) => void;
  /** Completion status chip and last-edit time shown above the form. */
  status?: string;
  updated?: string;
  history?: HistoryEntry[];
  /** Show the fill-percentage card and save incomplete forms as drafts. */
  draftable?: boolean;
  /** Treat every required field as mandatory before saving (no drafts). */
  strictRequired?: boolean;
  /** Extra validation, returns errors keyed by field path. */
  extraErrors?: (draft: Ctx) => Record<string, string>;
  intro?: ReactNode;
}

/** Schema-driven edit form: validate → face verification → commit → back. Shared by all owner editors. */
export function RecordForm({
  title,
  fields,
  initial,
  backHref,
  onCommit,
  status,
  updated,
  history,
  draftable,
  strictRequired,
  extraErrors,
  intro,
}: RecordFormProps) {
  const nav = useAppNavigation();
  const verify = useFaceVerification();
  const api = useFormDraft(initial);
  const { draft, dirty, setErrors } = api;
  useUnsavedChangesGuard(dirty);
  const [saving, setSaving] = useState(false);

  const missing = missingPaths(fields, draft).length;
  const percent = draftable ? fillPercent(fields, draft) : null;

  const save = () => {
    const errors = formatErrors(fields, draft);
    if (strictRequired) missingPaths(fields, draft).forEach((p) => (errors[p] = 'จำเป็นต้องกรอก'));
    Object.assign(errors, extraErrors?.(draft));
    if (Object.keys(errors).length) {
      setErrors(errors);
      toast('กรุณาแก้ไขข้อมูลที่ไม่ถูกต้อง', 'bad');
      setTimeout(() => document.querySelector('.fld.err')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
      return;
    }
    if (!dirty) {
      toast('ไม่มีการเปลี่ยนแปลง');
      return;
    }
    if (saving) return;
    verify(`บันทึก “${title}”`, () => {
      setSaving(true);
      onCommit(draft);
      nav.backAfterSave(backHref);
    });
  };

  return (
    <>
      <div className="fhead">
        {status && <StatusChip status={status} />}
        {updated && (
          <span className="xs mut">
            <Icon name="clock" size={13} /> แก้ไขล่าสุด {formatDateTime(updated)} · โดยเจ้าของบัญชี
          </span>
        )}
      </div>
      {percent !== null && (
        <div className="card" style={{ padding: '12px 14px', marginBottom: 12 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="sm">
              กรอกแล้ว <b>{percent}%</b>
            </span>
            <span className="xs mut">
              {missing ? `ช่องจำเป็นที่ยังว่าง ${missing} ช่อง → จะบันทึกเป็นร่าง` : 'ช่องจำเป็นครบแล้ว'}
            </span>
          </div>
          <ProgressBar percent={percent} className="mt" />
        </div>
      )}
      {intro}
      <div className="card">
        <form className="fgrid" onSubmit={(e) => e.preventDefault()}>
          <SchemaFields fields={fields} ctx={draft} api={api} />
        </form>
      </div>
      {history && history.length > 0 && (
        <details className="hist card mt">
          <summary>ประวัติการเปลี่ยนแปลง ({history.length})</summary>
          {history.map((h, i) => (
            <div className="log" key={i}>
              <div style={{ flex: 1 }}>
                <div className="sm">{h.ch.join(', ') || '—'}</div>
                <div className="tm">{formatDateTime(h.time)} · เจ้าของบัญชี · ยืนยันด้วย Face Recognition</div>
              </div>
            </div>
          ))}
        </details>
      )}
      <div className="actbar">
        <button className="btn ol" onClick={() => nav.back(backHref)}>
          ยกเลิก
        </button>
        <span className="sp" />
        <button className="btn" onClick={save}>
          <Icon name="face" size={19} /> {draftable && missing ? 'บันทึกร่าง' : 'บันทึก'}
        </button>
      </div>
    </>
  );
}
