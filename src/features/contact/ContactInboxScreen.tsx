'use client';

import { Screen } from '@/components/layout/Screen';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { currentContact } from '@/store/selectors';
import { AccessDenied } from './components/AccessDenied';

export function ContactInboxScreen() {
  const state = useDemoStore();
  const c = currentContact(state);

  if (!c || c.status === 'revoked') {
    return (
      <Screen title="การแจ้งเตือน">
        <AccessDenied title="ไม่มีสิทธิ์เข้าถึง" />
      </Screen>
    );
  }

  const messages = state.inbox[c.id] || [];
  return (
    <Screen title="การแจ้งเตือน" subtitle={c.name}>
      <div className="card">
        {messages.length ? (
          messages.map((m, i) => (
            <div className="log" key={i}>
              <span className="ico" style={{ width: 34, height: 34 }}>
                <Icon name={m.ch === 'SMS' ? 'mobile' : 'bell'} size={17} />
              </span>
              <div style={{ flex: 1 }}>
                <div>{m.msg}</div>
                <div className="tm">
                  {formatDateTime(m.time)} · {m.ch}
                </div>
              </div>
            </div>
          ))
        ) : (
          <EmptyState icon="bell" title="ยังไม่มีการแจ้งเตือน" text="เมื่อเจ้าของบัญชีอัปเดตข้อมูล คุณจะได้รับข้อความกลางที่นี่" />
        )}
      </div>
    </Screen>
  );
}
