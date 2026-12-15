import { maskId } from '@/lib/identity';
import { fmtDob } from '@/lib/thai-id';
import { useDemoStore } from '@/store/demo-store';

/** Card-reader result shown after scanning and after the DOPA check (simulated values). */
export function IdentitySummary() {
  const { name, idno, dob } = useDemoStore((s) => s.reg);
  return (
    <div className="card">
      <div className="vrow">
        <span>ชื่อ-นามสกุล</span>
        <b>{name}</b>
      </div>
      <div className="vrow">
        <span>เลขประจำตัวประชาชน</span>
        <b>{maskId('บัตรประชาชน', idno)}</b>
      </div>
      <div className="vrow" style={{ border: 0 }}>
        <span>วันเดือนปีเกิด</span>
        <b>{fmtDob(dob)}</b>
      </div>
    </div>
  );
}
