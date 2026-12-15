'use client';

import { useState } from 'react';
import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { StatusChip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { REQUEST_STATUSES } from '@/config/legacy-flow';
import { statusLabel } from '@/config/status';
import { formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { contactById, ownerName } from '@/store/selectors';
import type { RequestStatus } from '@/types/domain';

export function AdminDashboardScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const [filter, setFilter] = useState<'all' | RequestStatus>('all');
  const rows = state.requests.filter((r) => filter === 'all' || r.status === filter);
  const count = (s: RequestStatus) => state.requests.filter((r) => r.status === s).length;

  return (
    <Screen title="คำขอ Legacy Access" subtitle="Admin / Verifier">
      <div className="g3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))' }}>
        {REQUEST_STATUSES.map((s) => (
          <div className="card" style={{ margin: 0 }} key={s}>
            <div className="xs mut">{statusLabel(s)}</div>
            <b style={{ fontSize: 26 }}>{count(s)}</b>
          </div>
        ))}
      </div>
      <div className="filt mt">
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
          ทั้งหมด
        </button>
        {REQUEST_STATUSES.map((s) => (
          <button key={s} className={filter === s ? 'on' : ''} onClick={() => setFilter(s)}>
            {statusLabel(s).split(' (')[0]}
          </button>
        ))}
      </div>
      {rows.length ? (
        rows.map((r) => (
          <button key={r.id} className="rowl" onClick={() => nav.push(`/admin/requests/review?id=${encodeURIComponent(r.id)}`)}>
            <span className="ico">
              <Icon name="file" size={22} />
            </span>
            <span className="tx">
              <b>เจ้าของ: {ownerName(state)}</b>
              <span>
                ผู้ยื่น {contactById(state, r.cid)?.name} · {formatDateTime(r.created)}
              </span>
            </span>
            <StatusChip status={r.status} />
          </button>
        ))
      ) : (
        <div className="card">
          <EmptyState icon="file" title="ยังไม่มีคำขอ" text="สลับไปบทบาท “ผู้รับรู้” เพื่อยื่นคำขอแจ้งการเสียชีวิต" />
        </div>
      )}
    </Screen>
  );
}
