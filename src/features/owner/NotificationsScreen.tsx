'use client';

import { Screen } from '@/components/layout/Screen';
import { StatusChip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { Toggle } from '@/components/ui/Toggle';
import { neutralMessage } from '@/data/seed';
import { formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';

export function NotificationsScreen() {
  const notis = useDemoStore((s) => s.notis);
  const failSms = useDemoStore((s) => s.failSms);
  const toggleFailSms = useDemoStore((s) => s.toggleFailSms);
  const retry = useDemoStore((s) => s.retryDelivery);

  return (
    <Screen title="ศูนย์การแจ้งเตือน" subtitle="Notification Center" backHref="/owner">
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="row">
          <div style={{ flex: 1 }}>
            <b className="sm">จำลอง SMS ส่งไม่สำเร็จ ในการบันทึกครั้งถัดไป</b>
            <div className="xs mut">ใช้ทดสอบ AC-07: ข้อมูลยังบันทึกสำเร็จ แต่สถานะการส่งแสดง Failed และส่งใหม่ได้</div>
          </div>
          <Toggle on={failSms} label="จำลอง SMS ล้มเหลว" onChange={toggleFailSms} />
        </div>
      </div>
      {notis.length ? (
        notis.map((n) => (
          <div className="card" key={n.id}>
            <div className="ch">
              <div>
                <b>{n.label}</b>
                <div className="xs mut">
                  {formatDateTime(n.time)} · บันทึกข้อมูล: <span style={{ color: 'var(--ok)' }}>สำเร็จ (Saved)</span>
                </div>
              </div>
              <span className="ico" style={{ width: 36, height: 36 }}>
                <Icon name="bell" size={18} />
              </span>
            </div>
            <div className="xs mut" style={{ background: 'var(--soft)', padding: '8px 10px', borderRadius: 10 }}>
              ข้อความที่ส่ง: “{neutralMessage(n.time)}”
            </div>
            {n.deliveries.map((d, i) => (
              <div className="dl" key={i}>
                <span>
                  <Icon name={d.ch === 'SMS' ? 'mobile' : 'bell'} size={15} /> {d.name} · {d.ch}
                  {d.tries > 1 && <span className="xs mut"> (ครั้งที่ {d.tries})</span>}
                </span>
                <span className="row" style={{ gap: 6 }}>
                  <StatusChip status={d.status} />
                  {d.status === 'Failed' && (
                    <button className="btn ghost sm" onClick={() => retry(n.id, i)}>
                      <Icon name="refresh" size={15} /> ส่งใหม่
                    </button>
                  )}
                </span>
              </div>
            ))}
          </div>
        ))
      ) : (
        <EmptyState icon="bell" title="ยังไม่มีการแจ้งเตือน" text="เมื่อคุณบันทึกข้อมูล ระบบจะแจ้งผู้รับรู้และแสดงสถานะที่นี่" />
      )}
    </Screen>
  );
}
