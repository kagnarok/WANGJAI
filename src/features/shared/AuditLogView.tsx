'use client';

import { useState } from 'react';
import { AUDIT_KINDS } from '@/config/status';
import { useDemoStore } from '@/store/demo-store';
import type { AuditKind } from '@/types/domain';
import { AuditRow } from './AuditRow';

/** Filterable, append-only audit log shown to the owner and to admins. */
export function AuditLogView() {
  const audit = useDemoStore((s) => s.audit);
  const [filter, setFilter] = useState<'all' | AuditKind>('all');
  const rows = audit.filter((x) => filter === 'all' || x.kind === filter);

  return (
    <>
      <div className="filt">
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
          ทั้งหมด
        </button>
        {(Object.entries(AUDIT_KINDS) as [AuditKind, [string, string]][]).map(([kind, [label]]) => (
          <button key={kind} className={filter === kind ? 'on' : ''} onClick={() => setFilter(kind)}>
            {label}
          </button>
        ))}
      </div>
      <div className="card">
        {rows.length ? (
          rows.map((x, i) => <AuditRow key={`${x.time}-${i}`} entry={x} />)
        ) : (
          <p className="mut sm">ไม่มีรายการในหมวดนี้</p>
        )}
      </div>
      <p className="xs mut">Audit Log เป็นแบบเพิ่มอย่างเดียว ผู้ใช้ทั่วไปแก้ไขย้อนหลังไม่ได้</p>
    </>
  );
}
