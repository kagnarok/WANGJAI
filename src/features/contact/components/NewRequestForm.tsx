'use client';

import { SchemaFields } from '@/components/forms/SchemaFields';
import { useFormDraft } from '@/components/forms/useFormDraft';
import { useOverlay } from '@/components/overlays/OverlayProvider';
import { Callout } from '@/components/ui/Callout';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { LEGACY_REQUEST_FIELDS } from '@/data/request-forms';
import { formatErrors, missingPaths } from '@/lib/form-validation';
import { useDemoStore } from '@/store/demo-store';
import { ownerName } from '@/store/selectors';
import { toast } from '@/store/toast-store';
import type { Contact } from '@/types/domain';

const SUBMIT_MS = 1200;

/** Death-certificate upload form. Submitting only creates a request; nothing unlocks until an admin approves. */
export function NewRequestForm({ contact: c }: { contact: Contact }) {
  const { openSheet, closeSheet } = useOverlay();
  const submitRequest = useDemoStore((s) => s.submitLegacyRequest);
  const owner = useDemoStore(ownerName);
  const api = useFormDraft({});

  const submit = () => {
    const errors = formatErrors(LEGACY_REQUEST_FIELDS, api.draft);
    missingPaths(LEGACY_REQUEST_FIELDS, api.draft).forEach((p) => (errors[p] = 'จำเป็นต้องแนบ/กรอก'));
    if (Object.keys(errors).length) {
      api.setErrors(errors);
      toast('กรุณากรอกข้อมูลและแนบเอกสารให้ครบ', 'bad');
      return;
    }
    const d = api.draft;
    openSheet(
      <div className="ctr" style={{ padding: '20px 0' }}>
        <Spinner />
        <p>กำลังส่งคำขอ…</p>
      </div>,
      { dismissible: false },
    );
    setTimeout(() => {
      submitRequest({
        cid: c.id,
        death: d.death,
        note: d.note || '',
        cert: d.cert.name,
        relationDoc: d.rel.name,
        idCopy: d.idc.name,
      });
      closeSheet();
    }, SUBMIT_MS);
  };

  return (
    <div className="g2">
      <div>
        <div className="card" style={{ margin: 0 }}>
          <div className="vrow">
            <span>เจ้าของบัญชี</span>
            <b>{owner}</b>
          </div>
          <div className="vrow" style={{ border: 0 }}>
            <span>ผู้ยื่น</span>
            <b>
              {c.name} ({c.rel})
            </b>
          </div>
        </div>
        <div className="card">
          <form onSubmit={(e) => e.preventDefault()}>
            <SchemaFields fields={LEGACY_REQUEST_FIELDS} ctx={api.draft} api={api} />
          </form>
        </div>
      </div>
      <div className="stk">
        <Callout tone="warn">
          การส่งใบมรณะบัตร<b>ไม่ได้ปลดล็อกอัตโนมัติ</b> ระบบจะสร้างคำขอตรวจสอบ และปลดล็อกเมื่อ Admin / Verifier
          ตรวจเอกสารและอนุมัติแล้วเท่านั้น
        </Callout>
        <Callout tone="info" small>
          การตรวจใบมรณะบัตรในเดโมเป็นการจำลอง ไม่ได้ตรวจกับหน่วยงานรัฐจริง
        </Callout>
        <button className="btn w" onClick={submit}>
          <Icon name="send" size={18} /> ส่งคำขอตรวจสอบ
        </button>
      </div>
    </div>
  );
}
