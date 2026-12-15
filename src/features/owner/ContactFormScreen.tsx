'use client';

import { Screen } from '@/components/layout/Screen';
import { Callout } from '@/components/ui/Callout';
import { EmptyState } from '@/components/ui/EmptyState';
import { CONTACT_FIELDS } from '@/data/request-forms';
import { normalizeId } from '@/lib/identity';
import { useDemoStore } from '@/store/demo-store';
import { contactById } from '@/store/selectors';
import type { Ctx } from '@/types/schema';
import { RecordForm } from './components/RecordForm';

const CONTACTS_HREF = '/owner/contacts';

/** Add (no `contactId`) or edit a trusted contact. */
export function ContactFormScreen({ contactId }: { contactId?: string }) {
  const state = useDemoStore();
  const existing = contactId ? contactById(state, contactId) : undefined;

  if (contactId && !existing) {
    return (
      <Screen title="แก้ไขผู้รับรู้" subtitle="Trusted Contact" backHref={CONTACTS_HREF}>
        <div className="card">
          <EmptyState icon="users" title="ไม่พบผู้รับรู้" text="ผู้รับรู้นี้ไม่มีอยู่ในระบบ" />
        </div>
      </Screen>
    );
  }

  const initial: Ctx = existing
    ? {
        name: existing.name,
        rel: existing.rel,
        idType: existing.idType,
        idNo: existing.idNo,
        phone: existing.phone,
        email: existing.email || '',
        ch: [...(existing.ch || [])],
      }
    : { idType: 'บัตรประชาชน', ch: ['Push Notification', 'SMS'] };

  const duplicateIdError = (draft: Ctx): Record<string, string> => {
    const n = normalizeId(draft.idNo);
    const taken =
      n && state.contacts.some((c) => c.id !== contactId && c.status === 'active' && normalizeId(c.idNo) === n);
    return taken ? { idNo: 'เลขนี้ถูกใช้กับผู้รับรู้คนอื่นแล้ว' } : {};
  };

  return (
    <Screen title={existing ? 'แก้ไขผู้รับรู้' : 'เพิ่มผู้รับรู้'} subtitle="Trusted Contact" backHref={CONTACTS_HREF}>
      <RecordForm
        key={contactId ?? 'new'}
        title={existing ? 'ผู้รับรู้ ' + existing.name : 'ผู้รับรู้ใหม่'}
        fields={CONTACT_FIELDS}
        initial={initial}
        backHref={CONTACTS_HREF}
        strictRequired
        extraErrors={duplicateIdError}
        onCommit={(draft) => state.saveContact(contactId ?? null, draft)}
        intro={
          <Callout tone="info" small style={{ marginBottom: 12 }}>
            ผู้รับรู้เข้าสู่ระบบจากอุปกรณ์ของตนเอง แล้วยืนยันด้วยเลขบัตรประชาชนหรือ Passport ที่ตรงกับที่คุณระบุ
            เมื่อจับคู่สำเร็จจะเห็นข้อมูลที่คุณอนุญาตได้ทันที ยกเว้นสินทรัพย์และข้อมูลทางการเงินที่ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ ·
            การเป็นผู้รับรู้ไม่ได้ทำให้เป็นทายาท ผู้จัดการมรดก หรือเจ้าของทรัพย์สินโดยอัตโนมัติ
          </Callout>
        }
      />
    </Screen>
  );
}
