'use client';

import { Screen } from '@/components/layout/Screen';
import { AuditLogView } from '../shared/AuditLogView';

export function AdminAuditScreen() {
  return (
    <Screen title="Audit Log" subtitle="บันทึกทุกการแก้ไข ยืนยันตัวตน แจ้งเตือน และการเข้าถึง">
      <AuditLogView />
    </Screen>
  );
}
