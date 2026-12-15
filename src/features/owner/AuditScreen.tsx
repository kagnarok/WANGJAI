'use client';

import { Screen } from '@/components/layout/Screen';
import { AuditLogView } from '../shared/AuditLogView';

export function AuditScreen() {
  return (
    <Screen title="ประวัติการทำรายการ" subtitle="Audit Log" backHref="/owner">
      <AuditLogView />
    </Screen>
  );
}
