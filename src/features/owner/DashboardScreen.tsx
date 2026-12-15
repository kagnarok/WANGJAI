'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { Avatar } from '@/components/ui/Art';
import { Callout } from '@/components/ui/Callout';
import { StatusChip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icon-paths';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CATEGORIES } from '@/data/categories';
import { OWNER_AVATAR } from '@/config/design-assets';
import { statusLabel } from '@/config/status';
import { useDemoStore } from '@/store/demo-store';
import { activeContacts, categoryStatus, failedDeliveryCount, ownerName, progressPercent } from '@/store/selectors';
import { AuditRow } from '../shared/AuditRow';
import { categoryHref } from './paths';

export function DashboardScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const percent = progressPercent(state);
  const request = state.requests[0];
  const failed = failedDeliveryCount(state);

  const shortcuts: { href: string; icon: IconName; title: string; text: string }[] = [
    { href: '/owner/my-life', icon: 'user', title: 'ข้อมูลผู้กรอก', text: 'ข้อมูลชีวิต สุขภาพ ทรัพย์สิน และความประสงค์' },
    {
      href: '/owner/contacts',
      icon: 'users',
      title: 'ข้อมูลผู้รับรู้',
      text: `${activeContacts(state).length} คนที่คุณไว้ใจ · รับการแจ้งเตือน`,
    },
    {
      href: '/owner/access',
      icon: 'lock',
      title: 'การเข้าถึงข้อมูล',
      text: request ? statusLabel(request.status) : 'ยังไม่มีคำขอ · ขอบเขตการเปิดเผย',
    },
  ];

  return (
    <Screen title="หน้าหลัก" subtitle="WANGJAI วางใจ">
      {state.legacy && (
        <Callout tone="ok" icon="shield" style={{ marginBottom: 12 }}>
          <b>ปลดล็อกสินทรัพย์แล้ว</b> คำขอพร้อมใบมรณะบัตรได้รับอนุมัติ ผู้รับรู้ที่ยังมีสิทธิ์เห็นสินทรัพย์และข้อมูลทางการเงินที่คุณอนุญาต (สถานะจำลอง)
        </Callout>
      )}
      <div className="split">
        <div>
          <div className="card hello lt">
            <div className="row">
              <Avatar name={state.data.personal.name} src={OWNER_AVATAR} size={72} className="hl-av" />
              <div style={{ flex: 1 }}>
                <div className="sm mut">สวัสดี</div>
                <b className="hl-name">{ownerName(state)}</b>
                <div>
                  <span className="chip c-blue">
                    <Icon name="shield" size={13} /> บัญชีเจ้าของข้อมูล · ยืนยันตัวตนแล้ว
                  </span>
                </div>
              </div>
            </div>
            <div className="hl-pg">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <b className="sm">ความคืบหน้าการจัดทำข้อมูล</b>
                <b className="hl-pct">{percent}%</b>
              </div>
              <ProgressBar percent={percent} />
            </div>
          </div>
          {failed > 0 && (
            <button
              className="bx e"
              style={{ width: '100%', border: 0, cursor: 'pointer', textAlign: 'left' }}
              onClick={() => nav.push('/owner/notifications')}
            >
              <Icon name="alert" size={18} />
              <span>
                <b>แจ้งเตือนส่งไม่สำเร็จ {failed} รายการ</b> ข้อมูลของคุณบันทึกแล้ว แตะเพื่อส่งใหม่
              </span>
            </button>
          )}
          <div className="sc-list">
            {shortcuts.map((s, n) => (
              <button key={s.href} className="rowl big" onClick={() => nav.push(s.href)}>
                <span className="ico">
                  <Icon name={s.icon} size={24} />
                </span>
                <span className="tx">
                  <b>
                    {n + 1} {s.title}
                  </b>
                  <span>{s.text}</span>
                </span>
                <Icon name="right" size={18} />
              </button>
            ))}
          </div>
          <div className="card">
            <div className="ch">
              <h3>หมวดข้อมูลใน My Life</h3>
              <span className="xs mut">8 หมวด</span>
            </div>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className="rowl tint"
                style={{ padding: '9px 10px' }}
                onClick={() => nav.push(categoryHref(c.key))}
              >
                <span className="ico" style={{ width: 34, height: 34 }}>
                  <Icon name={c.icon} size={18} />
                </span>
                <span className="tx">
                  <b style={{ fontSize: 14.5 }}>{c.name}</b>
                </span>
                <StatusChip status={categoryStatus(state, c.key)} />
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="card">
            <div className="ch">
              <h3>กิจกรรมล่าสุด</h3>
              <button className="btn ghost sm" onClick={() => nav.push('/owner/audit')}>
                ดูทั้งหมด
              </button>
            </div>
            {state.audit.slice(0, 6).map((a, i) => (
              <AuditRow key={`${a.time}-${i}`} entry={a} iconSize={16} showDetail={false} />
            ))}
          </div>
          <Callout tone="info">
            <b>ข้อมูลของคุณปลอดภัย</b> ทุกการบันทึกต้องยืนยันตัวตนด้วยใบหน้า และผู้รับรู้จะได้รับแจ้งเตือนแบบไม่เปิดเผยรายละเอียด
          </Callout>
        </div>
      </div>
    </Screen>
  );
}
