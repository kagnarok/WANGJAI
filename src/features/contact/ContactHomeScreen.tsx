'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { Avatar } from '@/components/ui/Art';
import { Callout } from '@/components/ui/Callout';
import { Chip, StatusChip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { OWNER_AVATAR } from '@/config/design-assets';
import { UNLOCK_STEPS } from '@/config/legacy-flow';
import { statusLabel } from '@/config/status';
import { CATEGORIES, isLockedCategory } from '@/data/categories';
import { lastMessagesFor } from '@/lib/last-memory';
import { useDemoStore } from '@/store/demo-store';
import { canSeeCategory, categoryStatus, contactById, currentContact, openRequest, ownerName } from '@/store/selectors';
import { AccessRightsTable } from '../shared/AccessRightsTable';
import { AccessDenied } from './components/AccessDenied';
import { PairingCard } from './components/PairingCard';

export function ContactHomeScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const c = currentContact(state);

  if (!c) {
    return (
      <Screen title="ผู้รับรู้">
        <AccessDenied title="ไม่พบผู้รับรู้" />
      </Screen>
    );
  }
  if (c.status === 'revoked') {
    return (
      <Screen title={`สวัสดี ${c.name}`} subtitle="ผู้รับรู้">
        <AccessDenied title="สิทธิ์ผู้รับรู้ของคุณถูกเพิกถอนแล้ว (Revoked)" />
      </Screen>
    );
  }
  if (!c.paired) {
    return (
      <Screen title="จับคู่บัญชี" subtitle="ID Mapping ด้วยบัตรประชาชน / Passport">
        <PairingCard key={c.id} contact={c} />
      </Screen>
    );
  }

  const mine = state.requests.find((r) => r.cid === c.id);
  const open = openRequest(state);
  const openBy = open && contactById(state, open.cid);

  const memos = lastMessagesFor(state, c.id);
  const openMemos = memos.filter((m) => m.isOpen).length;
  const viewCategory = (key: string, name: string) => {
    state.log(c.name, 'access', `เปิดดูข้อมูลหมวด “${name}” (Legacy)`);
    nav.push(`/contact/data/${key}`);
  };

  return (
    <Screen title={`สวัสดี ${c.name}`} subtitle="ผู้รับรู้ (Trusted Contact)">
      <div className="card hello">
        <div className="row">
          <Avatar name={state.data.personal.name} src={OWNER_AVATAR} size={52} />
          <div>
            <div className="sm" style={{ opacity: 0.85 }}>
              คุณเป็นผู้รับรู้ของ
            </div>
            <b style={{ fontSize: 19 }}>{ownerName(state)}</b>
            <div className="fl">
              <Chip>{c.rel}</Chip>
              <Chip>
                <Icon name="check" size={12} /> จับคู่ Owner ID แล้ว
              </Chip>
            </div>
          </div>
        </div>
      </div>
      <div className="g2 mt">
        <div className="stk">
          <div className="card" style={{ margin: 0 }}>
            <div className="ch">
              <h3>ข้อมูลที่คุณเข้าถึงได้</h3>
              <span className="xs mut">ตามที่เจ้าของอนุญาต</span>
            </div>
            {CATEGORIES.map((cat) =>
              canSeeCategory(state, cat.key) ? (
                <button
                  key={cat.key}
                  className="rowl"
                  style={{ padding: '9px 10px' }}
                  onClick={() => viewCategory(cat.key, cat.name)}
                >
                  <span className="ico" style={{ width: 34, height: 34 }}>
                    <Icon name={cat.icon} size={18} />
                  </span>
                  <span className="tx">
                    <b style={{ fontSize: 14.5 }}>{cat.name}</b>
                    <span>{statusLabel(categoryStatus(state, cat.key))}</span>
                  </span>
                  <Icon name="right" size={17} />
                </button>
              ) : (
                <div key={cat.key} className="rowl" style={{ padding: '9px 10px', cursor: 'default', opacity: 0.6 }}>
                  <span className="ico" style={{ width: 34, height: 34 }}>
                    <Icon name="lock" size={18} />
                  </span>
                  <span className="tx">
                    <b style={{ fontSize: 14.5 }}>{cat.name}</b>
                    <span>
                      {isLockedCategory(cat.key) && !state.legacy
                        ? 'ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ'
                        : 'เจ้าของไม่ได้อนุญาตให้เข้าถึง'}
                    </span>
                  </span>
                </div>
              ),
            )}
          </div>
          <h3 style={{ fontSize: 15 }}>สิทธิ์การเข้าถึงข้อมูล</h3>
          <AccessRightsTable />
        </div>
        <div className="stk">
          <div className="card" style={{ margin: 0 }}>
            <div className="ch">
              <h3>ปลดล็อกสินทรัพย์และข้อมูลทางการเงิน</h3>
              {state.legacy ? <StatusChip status="Approved" /> : mine ? <StatusChip status={mine.status} /> : null}
            </div>
            {state.legacy ? (
              <p className="sm mut" style={{ margin: 0 }}>
                ปลดล็อกแล้ว — ดูได้ในหมวด “ทรัพย์สินและภาระผูกพัน” และเอกสารทางการเงิน
              </p>
            ) : (
              <>
                <ul className="tl mt">
                  {UNLOCK_STEPS.map((step, i) => (
                    <li key={step}>
                      <span className="num">{i + 1}</span>
                      <div className="sm">{step}</div>
                    </li>
                  ))}
                </ul>
                {open && open.cid !== c.id ? (
                  <p className="sm mut" style={{ margin: 0 }}>
                    มีคำขอที่ยื่นโดย {openBy?.name} อยู่ระหว่างดำเนินการ ({statusLabel(open.status)})
                  </p>
                ) : mine && mine.status !== 'Rejected' ? (
                  <button className="btn ol w" onClick={() => nav.push('/contact/request')}>
                    ดูสถานะคำขอ
                  </button>
                ) : (
                  <>
                    {mine && (
                      <p className="sm mut" style={{ marginTop: 0 }}>
                        คำขอก่อนหน้าถูกปฏิเสธ คุณยื่นคำขอใหม่ได้
                      </p>
                    )}
                    <button className="btn w" onClick={() => nav.push('/contact/request')}>
                      <Icon name="upload" size={18} /> อัปโหลดใบมรณะบัตร
                    </button>
                  </>
                )}
              </>
            )}
          </div>
          {state.legacy && memos.length ? (
            <button className="rowl" style={{ margin: 0 }} onClick={() => nav.push('/contact/memories')}>
              <span className="ico">
                <Icon name="heart" size={22} />
              </span>
              <span className="tx">
                <b>ความทรงจำสุดท้าย</b>
                <span>
                  ข้อความถึงคุณ {memos.length} รายการ · เปิดได้แล้ว {openMemos}
                </span>
              </span>
              <Icon name="right" size={18} />
            </button>
          ) : (
            <div className="rowl" style={{ margin: 0, cursor: 'default', opacity: 0.6 }}>
              <span className="ico">
                <Icon name="lock" size={22} />
              </span>
              <span className="tx">
                <b>ความทรงจำสุดท้าย</b>
                <span>{state.legacy ? 'ไม่มีข้อความที่ฝากถึงคุณ' : 'ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ'}</span>
              </span>
            </div>
          )}
          <button className="rowl" style={{ margin: 0 }} onClick={() => nav.push('/contact/inbox')}>
            <span className="ico">
              <Icon name="bell" size={22} />
            </span>
            <span className="tx">
              <b>การแจ้งเตือน</b>
              <span>{(state.inbox[c.id] || []).length} รายการ</span>
            </span>
            <Icon name="right" size={18} />
          </button>
          <Callout tone="info" small>
            ทุกการเปิดดูถูกบันทึกใน Audit Log · การเป็นผู้รับรู้ไม่ได้ทำให้คุณเป็นทายาท ผู้จัดการมรดก หรือเจ้าของทรัพย์สินโดยอัตโนมัติ
          </Callout>
        </div>
      </div>
    </Screen>
  );
}
