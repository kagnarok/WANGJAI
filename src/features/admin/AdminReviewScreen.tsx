'use client';

import { useState } from 'react';
import { Screen } from '@/components/layout/Screen';
import { useOverlay } from '@/components/overlays/OverlayProvider';
import { Callout } from '@/components/ui/Callout';
import { ChoiceButton } from '@/components/ui/ChoiceButton';
import { StatusChip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { statusLabel } from '@/config/status';
import { formatDate, formatDateTime } from '@/lib/format';
import { maskId } from '@/lib/identity';
import { useDemoStore } from '@/store/demo-store';
import { contactById, ownerName } from '@/store/selectors';
import { toast } from '@/store/toast-store';
import type { LegacyRequest, RequestFile, RequestStatus } from '@/types/domain';

const CHECKLIST = [
  { key: 'doc', label: 'ตรวจความถูกต้องของใบมรณะบัตรและเอกสาร' },
  { key: 'id', label: 'ตรวจตัวตนผู้ยื่นตรงกับเลขบัตร/Passport ที่เจ้าของระบุ' },
  { key: 'rel', label: 'ตรวจความสัมพันธ์/อำนาจตามที่เจ้าของกำหนด' },
] as const;
type CheckKey = (typeof CHECKLIST)[number]['key'];

const PREVIEW_LINES = [90, 70, 85, 60, 75, 40];

function DocumentPreview({ file }: { file: RequestFile }) {
  const { closeSheet } = useOverlay();
  return (
    <>
      <h3>{file.label}</h3>
      <p className="sub">{file.name}</p>
      <div className="docprev">
        <b className="sm">เอกสารจำลอง</b>
        {PREVIEW_LINES.map((w, i) => (
          <div className="ln" key={i} style={{ width: `${w}%` }} />
        ))}
      </div>
      <p className="xs mut ctr">เดโมไม่ได้ตรวจเอกสารกับหน่วยงานรัฐจริง</p>
      <div className="btns">
        <button className="btn w" onClick={closeSheet}>
          ปิด
        </button>
      </div>
    </>
  );
}

export function AdminReviewScreen({ requestId }: { requestId: string }) {
  const state = useDemoStore();
  const request = state.requests.find((r) => r.id === requestId);
  return (
    <Screen
      title={request ? 'ตรวจสอบคำขอ' : 'ไม่พบคำขอ'}
      subtitle={request ? statusLabel(request.status) : undefined}
      backHref="/admin"
    >
      {request ? <ReviewBody key={request.id + request.status} request={request} /> : null}
    </Screen>
  );
}

function ReviewBody({ request: r }: { request: LegacyRequest }) {
  const state = useDemoStore();
  const { confirm, openSheet } = useOverlay();
  const [checked, setChecked] = useState<Record<CheckKey, boolean>>({ doc: false, id: false, rel: false });
  const [reason, setReason] = useState('');
  const c = contactById(state, r.cid);
  const done = r.status === 'Approved' || r.status === 'Rejected';
  const allChecked = Object.values(checked).every(Boolean);

  const decide = (status: RequestStatus) => {
    const text = reason.trim();
    if (status !== 'Approved' && !text) return toast('กรุณาระบุเหตุผล', 'bad');
    state.decideRequest(r.id, status, text);
    toast(statusLabel(status), 'ok');
  };

  const openDocument = (f: RequestFile) => {
    state.log('เจ้าหน้าที่', 'access', `เปิดดูเอกสาร “${f.label}” ของคำขอ`);
    openSheet(<DocumentPreview file={f} />);
  };

  return (
    <div className="g2">
      <div className="stk">
        <div className="card" style={{ margin: 0 }}>
          <h3>ข้อมูลคำขอ</h3>
          <div className="vrow">
            <span>เจ้าของบัญชี</span>
            <b>{ownerName(state)}</b>
          </div>
          <div className="vrow">
            <span>ผู้ยื่น</span>
            <b>{c?.name}</b>
          </div>
          <div className="vrow">
            <span>ความสัมพันธ์ที่เจ้าของระบุ</span>
            <b>{c?.rel}</b>
          </div>
          <div className="vrow">
            <span>เบอร์โทรผู้ยื่น</span>
            <b>{c?.phone}</b>
          </div>
          <div className="vrow">
            <span>วันที่เสียชีวิต</span>
            <b>{formatDate(r.death)}</b>
          </div>
          <div className="vrow">
            <span>เอกสารยืนยันตัวตน (ID Mapping)</span>
            <b>
              {c?.idType} {maskId(c?.idType, c?.idNo)}
            </b>
          </div>
          <div className="vrow" style={{ border: 0 }}>
            <span>สถานะผู้ยื่น</span>
            <b>{c && <StatusChip status={c.status} />}</b>
          </div>
          {r.note && (
            <Callout tone="info" small className="mt">
              {r.note}
            </Callout>
          )}
        </div>
        <div className="card" style={{ margin: 0 }}>
          <h3>เอกสารประกอบ</h3>
          {r.files.map((f, i) => (
            <div className="dl" key={i}>
              <span>
                <Icon name="file" size={16} /> {f.label}: {f.name}
              </span>
              <button className="btn ghost sm" onClick={() => openDocument(f)}>
                <Icon name="eye" size={15} /> เปิดดู
              </button>
            </div>
          ))}
        </div>
        <div className="card" style={{ margin: 0 }}>
          <h3>ประวัติ</h3>
          {r.history.map((h, i) => (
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
      </div>
      <div className="stk">
        {done ? (
          <div className="card" style={{ margin: 0 }}>
            <EmptyState
              icon={r.status === 'Approved' ? 'check' : 'x'}
              title="ดำเนินการแล้ว"
              text={statusLabel(r.status)}
            />
          </div>
        ) : (
          <>
            <div className="card" style={{ margin: 0 }}>
              <h3>รายการตรวจก่อนอนุมัติ</h3>
              <div className="opts mt" style={{ flexDirection: 'column' }}>
                {CHECKLIST.map((item) => (
                  <ChoiceButton
                    key={item.key}
                    kind="checkbox"
                    selected={checked[item.key]}
                    onClick={() => setChecked((c0) => ({ ...c0, [item.key]: !c0[item.key] }))}
                  >
                    {item.label}
                  </ChoiceButton>
                ))}
              </div>
              <label className="fld mt">
                <span>
                  เหตุผล / หมายเหตุ <span className="xs mut">(จำเป็นเมื่อปฏิเสธหรือขอข้อมูลเพิ่ม)</span>
                </span>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} />
              </label>
              <div className="stk">
                <button
                  className="btn w"
                  disabled={!allChecked}
                  onClick={() =>
                    confirm({
                      title: 'อนุมัติคำขอ?',
                      body: 'ระบบจะปลดล็อกสินทรัพย์และข้อมูลทางการเงินที่เจ้าของอนุญาต ให้ผู้รับรู้ทุกคนที่ยังมีสิทธิ์',
                      confirmLabel: 'อนุมัติ',
                      onConfirm: () => decide('Approved'),
                    })
                  }
                >
                  <Icon name="check" size={18} /> อนุมัติ
                </button>
                {!allChecked && (
                  <p className="xs mut ctr" style={{ margin: '-4px 0 0' }}>
                    ต้องติ๊กครบทั้ง 3 ข้อก่อนอนุมัติ
                  </p>
                )}
                <button className="btn ol w" onClick={() => decide('Need More Information')}>
                  ขอข้อมูลเพิ่มเติม
                </button>
                <button
                  className="btn ol w"
                  style={{ color: 'var(--bad)', borderColor: 'var(--bad)' }}
                  onClick={() =>
                    confirm({
                      title: 'ปฏิเสธคำขอ?',
                      body: 'ผู้ยื่นจะได้รับแจ้งพร้อมเหตุผล และสามารถยื่นคำขอใหม่ได้',
                      confirmLabel: 'ปฏิเสธ',
                      tone: 'red',
                      onConfirm: () => decide('Rejected'),
                    })
                  }
                >
                  ปฏิเสธ
                </button>
              </div>
            </div>
            <Callout tone="info" small>
              เมื่ออนุมัติ ระบบปลดล็อกเฉพาะสินทรัพย์และข้อมูลทางการเงินที่เจ้าของอนุญาต ให้ผู้รับรู้ทุกคนที่ยังมีสิทธิ์
            </Callout>
            <p className="wm" style={{ textAlign: 'left' }}>
              Open Decision: ผู้อนุมัติคนเดียว หรือ Two-person approval — เดโมใช้ผู้อนุมัติคนเดียว
            </p>
          </>
        )}
      </div>
    </div>
  );
}
