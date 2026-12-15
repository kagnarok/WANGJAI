import { useDemoStore } from '@/store/demo-store';

/** Card-reader result shown after scanning and after the DOPA check (simulated values). */
export function IdentitySummary() {
  const name = useDemoStore((s) => s.reg.name);
  return (
    <div className="card">
      <div className="vrow">
        <span>ชื่อ-นามสกุล</span>
        <b>{name}</b>
      </div>
      <div className="vrow">
        <span>เลขประจำตัวประชาชน</span>
        <b>1-2345-xxxxx-xx-3</b>
      </div>
      <div className="vrow" style={{ border: 0 }}>
        <span>วันเดือนปีเกิด</span>
        <b>19 พ.ค. 2536</b>
      </div>
    </div>
  );
}
