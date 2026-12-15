'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { EmptyState } from '@/components/ui/EmptyState';
import { statusLabel } from '@/config/status';
import { useDemoStore } from '@/store/demo-store';
import { contactById, currentContact, openRequest } from '@/store/selectors';
import { AccessDenied } from './components/AccessDenied';
import { NewRequestForm } from './components/NewRequestForm';
import { RequestStatusView } from './components/RequestStatusView';

export function ContactRequestScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const c = currentContact(state);

  if (!c || c.status === 'revoked') {
    return (
      <Screen title="คำขอเข้าถึงข้อมูล">
        <AccessDenied title="ไม่มีสิทธิ์ยื่นคำขอ" />
      </Screen>
    );
  }
  if (!c.paired) {
    return (
      <Screen title="คำขอเข้าถึงข้อมูล">
        <div className="card">
          <EmptyState
            icon="idcard"
            title="ต้องจับคู่บัญชีก่อน"
            text="เข้าสู่ระบบด้วยเลขบัตรประชาชนหรือ Passport ที่หน้าหลัก"
            action={
              <button className="btn" onClick={() => nav.root('/contact')}>
                ไปหน้าจับคู่บัญชี
              </button>
            }
          />
        </div>
      </Screen>
    );
  }

  const open = openRequest(state);
  if (open && open.cid !== c.id) {
    return (
      <Screen title="คำขอเข้าถึงข้อมูล">
        <div className="card">
          <EmptyState
            icon="clock"
            title="มีคำขออยู่ระหว่างดำเนินการ"
            text={`ยื่นโดย ${contactById(state, open.cid)?.name} · ${statusLabel(open.status)}`}
          />
        </div>
      </Screen>
    );
  }

  const mine = state.requests.find((r) => r.cid === c.id && r.status !== 'Rejected');
  if (mine) {
    return (
      <Screen title="สถานะคำขอ" subtitle="ปลดล็อกสินทรัพย์และข้อมูลทางการเงิน">
        <RequestStatusView key={mine.id + mine.status} request={mine} />
      </Screen>
    );
  }

  return (
    <Screen title="อัปโหลดใบมรณะบัตร" subtitle="ขอปลดล็อกสินทรัพย์และข้อมูลทางการเงิน">
      <NewRequestForm key={c.id} contact={c} />
    </Screen>
  );
}
