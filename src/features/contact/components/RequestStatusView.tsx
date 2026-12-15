'use client';

import { SchemaFields } from '@/components/forms/SchemaFields';
import { useFormDraft } from '@/components/forms/useFormDraft';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Callout } from '@/components/ui/Callout';
import { StatusChip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { formatDate, formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import type { LegacyRequest } from '@/types/domain';
import type { FieldDef } from '@/types/schema';

const TIMELINE = [
  'อัปโหลดใบมรณะบัตร · ระบบสร้างคำขอ',
  'Admin ตรวจสอบเอกสาร ตัวตน และความสัมพันธ์',
  'Admin อนุมัติ → ปลดล็อกสินทรัพย์/การเงินที่อนุญาต',
];

const EXTRA_DOC_FIELDS: FieldDef[] = [
  { k: 'extra', l: 'แนบเอกสารเพิ่มเติม', t: 'file', req: true },
  { k: 'note', l: 'คำอธิบาย', t: 'textarea' },
];

export function RequestHistory({ request }: { request: LegacyRequest }) {
  return (
    <div className="card" style={{ margin: 0 }}>
      <h3>ประวัติคำขอ</h3>
      {request.history.map((h, i) => (
        <div className="log" key={i}>
          <div>
            <div className="sm">
              <StatusChip status={h.status} /> {h.reason}
            </div>
            <div className="tm">
              {formatDateTime(h.time)} · {h.by}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ExtraDocumentsCard({ request }: { request: LegacyRequest }) {
  const resubmit = useDemoStore((s) => s.resubmitLegacyRequest);
  const api = useFormDraft({});

  const submit = () => {
    if (!api.draft.extra) return api.setErrors({ extra: 'กรุณาแนบเอกสาร' });
    resubmit(request.id, api.draft.extra.name, api.draft.note || '');
  };

  return (
    <div className="card" style={{ margin: 0 }}>
      <h3>ส่งเอกสารเพิ่มเติม</h3>
      <form className="mt" onSubmit={(e) => e.preventDefault()}>
        <SchemaFields fields={EXTRA_DOC_FIELDS} ctx={api.draft} api={api} />
      </form>
      <button className="btn w" onClick={submit}>
        <Icon name="send" size={18} /> ส่งเอกสารเพิ่มเติม
      </button>
    </div>
  );
}

/** Progress of the contact's own Legacy request, plus the "send more documents" form when requested. */
export function RequestStatusView({ request: r }: { request: LegacyRequest }) {
  const nav = useAppNavigation();
  const reached = r.status === 'Approved' ? 3 : 1;

  return (
    <div className="g2">
      <div className="card" style={{ margin: 0 }}>
        <div className="ch">
          <h3>คำขอแจ้งการเสียชีวิต</h3>
          <StatusChip status={r.status} />
        </div>
        <ul className="tl">
          {TIMELINE.map((s, i) => (
            <li key={s}>
              <span className={`num ${i < reached ? 'dn' : i === reached ? 'on' : ''}`.trim()}>
                {i < reached ? <Icon name="check" size={15} /> : i + 1}
              </span>
              <div>
                <b className="sm">{s}</b>
              </div>
            </li>
          ))}
        </ul>
        <div className="vrow">
          <span>ยื่นเมื่อ</span>
          <b>{formatDateTime(r.created)}</b>
        </div>
        <div className="vrow">
          <span>วันที่เสียชีวิต</span>
          <b>{formatDate(r.death)}</b>
        </div>
        <div className="vrow" style={{ border: 0 }}>
          <span>เอกสารแนบ</span>
          <b>{r.files.length} ไฟล์</b>
        </div>
        {r.status === 'Pending Review' && (
          <Callout tone="info" icon="lock" small>
            ระหว่างรอตรวจสอบ สินทรัพย์และข้อมูลทางการเงินยังคงล็อกอยู่
          </Callout>
        )}
        {r.status === 'Approved' && (
          <button className="btn w mt" onClick={() => nav.root('/contact')}>
            <Icon name="eye" size={18} /> ไปดูข้อมูลที่ปลดล็อกแล้ว
          </button>
        )}
      </div>
      <div className="stk">
        {r.status === 'Need More Information' && (
          <>
            <Callout tone="warn">
              <b>เจ้าหน้าที่ขอข้อมูลเพิ่มเติม:</b> {r.reason}
            </Callout>
            <ExtraDocumentsCard request={r} />
          </>
        )}
        <RequestHistory request={r} />
      </div>
    </div>
  );
}
