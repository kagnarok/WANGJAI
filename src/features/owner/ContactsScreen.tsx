'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { useOverlay } from '@/components/overlays/OverlayProvider';
import { useFaceVerification } from '@/components/overlays/useFaceVerification';
import { Avatar } from '@/components/ui/Art';
import { Callout } from '@/components/ui/Callout';
import { Chip, StatusChip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { contactAvatar } from '@/config/design-assets';
import { formatDateTime } from '@/lib/format';
import { maskId } from '@/lib/identity';
import { useDemoStore } from '@/store/demo-store';
import type { Contact } from '@/types/domain';

export function ContactsScreen() {
  const nav = useAppNavigation();
  const { confirm } = useOverlay();
  const verify = useFaceVerification();
  const contacts = useDemoStore((s) => s.contacts);
  const revokeContact = useDemoStore((s) => s.revokeContact);

  const revoke = (c: Contact) =>
    confirm({
      title: 'เพิกถอนผู้รับรู้?',
      body: `${c.name} จะจะเข้าถึงข้อมูลไม่ได้ ไม่ได้รับแจ้งเตือน และยื่นคำขอปลดล็อกไม่ได้อีกต่อไป`,
      confirmLabel: 'ยืนยันการเพิกถอน',
      tone: 'red',
      onConfirm: () => verify(`เพิกถอนผู้รับรู้ ${c.name}`, () => revokeContact(c.id)),
    });

  return (
    <Screen title="ข้อมูลผู้รับรู้" subtitle="Trusted Contacts" backHref="/owner">
      <div className="split">
        <div>
          {contacts.length ? (
            <div className="g2">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="card"
                  style={{ margin: 0, opacity: c.status === 'revoked' ? 0.6 : undefined }}
                >
                  <div className="row">
                    <Avatar name={c.name} src={contactAvatar(c.id)} size={52} />
                    <div style={{ flex: 1 }}>
                      <b>{c.name}</b>
                      <div className="fl" style={{ marginTop: 2 }}>
                        <Chip tone="c-p">{c.rel}</Chip>
                        {c.status === 'revoked' && <StatusChip status="revoked" />}
                      </div>
                    </div>
                  </div>
                  <div className="row mt sm mut">
                    <Icon name="idcard" size={16} /> {c.idType} {maskId(c.idType, c.idNo)}
                  </div>
                  <div className="row sm mut" style={{ marginTop: 4 }}>
                    <Icon name="phone" size={16} /> {c.phone}
                  </div>
                  <div className="xs mut" style={{ marginTop: 4 }}>
                    {c.paired
                      ? `เข้าสู่ระบบและจับคู่กับบัญชีแล้วเมื่อ ${formatDateTime(c.paired)}`
                      : 'ยังไม่ได้เข้าสู่ระบบจากอุปกรณ์ของผู้รับรู้'}
                  </div>
                  <div className="fl mt">
                    {(c.ch || []).map((x) => (
                      <Chip key={x}>
                        <Icon name={x === 'SMS' ? 'mobile' : 'bell'} size={13} /> {x}
                      </Chip>
                    ))}
                  </div>
                  <div className="xs mut mt">เพิ่มเมื่อ {formatDateTime(c.added)}</div>
                  {c.status === 'active' && (
                    <div className="fl mt">
                      <button
                        className="btn ghost sm"
                        onClick={() => nav.push(`/owner/contacts/edit?id=${encodeURIComponent(c.id)}`)}
                      >
                        <Icon name="edit" size={16} /> แก้ไข
                      </button>
                      <button
                        className="btn ol sm"
                        style={{ color: 'var(--bad)', borderColor: 'var(--bad)' }}
                        onClick={() => revoke(c)}
                      >
                        เพิกถอน
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="users" title="ยังไม่มีผู้รับรู้" text="เพิ่มคนที่คุณไว้ใจเพื่อรับรู้ข้อมูลและแจ้งเตือน" />
          )}
          <button className="btn ghost w add-dash" onClick={() => nav.push('/owner/contacts/new')}>
            <Icon name="plus" size={20} /> เพิ่มผู้รับรู้
          </button>
          <Callout tone="info">
            ผู้รับรู้เชื่อมโยงกับบัญชีของคุณด้วย<b>เลขบัตรประชาชนหรือ Passport</b> เมื่อเข้าสู่ระบบและจับคู่สำเร็จ จะเห็นข้อมูลส่วนตัว สุขภาพ
            ความประสงค์ และเอกสารที่คุณอนุญาต ส่วน
            <b>สินทรัพย์และข้อมูลทางการเงินล็อกไว้</b>จนกว่าจะส่งใบมรณะบัตรและเจ้าหน้าที่อนุมัติ
          </Callout>
        </div>
        <div>
          <div className="card">
            <h3>ช่องทางแจ้งเตือน</h3>
            <p className="sm mut" style={{ margin: '6px 0 0' }}>
              เมื่อคุณบันทึกข้อมูลสำเร็จ ระบบจะส่ง Push Notification และ SMS ตามช่องทางที่ผู้รับรู้แต่ละคนยินยอม
              โดยใช้ข้อความกลางที่ไม่เปิดเผยรายละเอียดสุขภาพหรือทรัพย์สิน
            </p>
          </div>
        </div>
      </div>
    </Screen>
  );
}
