'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { Art } from '@/components/ui/Art';
import { Callout } from '@/components/ui/Callout';
import { Chip, StatusChip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { UNLOCK_STEPS } from '@/config/legacy-flow';
import { CATEGORIES } from '@/data/categories';
import { formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { contactById } from '@/store/selectors';
import { AccessRightsTable } from '../shared/AccessRightsTable';

export function AccessScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const request = state.requests[0];
  const accessLog = state.audit.filter((a) => a.kind === 'access');
  const allowedCategories = CATEGORIES.filter((c) => state.disclosure[c.key]).length;
  const allowedAssets = Object.values(state.discAsset).filter(Boolean).length;

  return (
    <Screen title="การเข้าถึงข้อมูล" subtitle="Legacy Access" backHref="/owner">
      <div className="split">
        <div className="card acc-hero" style={{ margin: 0 }}>
          <div className="ctr">
            <div className="ill-tile">
              <Art name="folderLock" width={216} className="hero-art fade" />
            </div>
            <h3>ยื่นคำขอเข้าถึงข้อมูลเมื่อเจ้าของข้อมูลเสียชีวิต</h3>
          </div>
          <p className="sm mut ctr" style={{ margin: '4px 0 10px' }}>
            ผู้รับรู้เชื่อมโยงด้วยเลขบัตรประชาชน/Passport · สินทรัพย์และการเงินปลดล็อกตามขั้นตอน
          </p>
          <ul className="tl fill mt">
            {UNLOCK_STEPS.map((step, i) => (
              <li key={step}>
                <span className="num">{i + 1}</span>
                <div className="sm">{step}</div>
              </li>
            ))}
          </ul>
          <Callout tone="warn" small>
            การส่งใบมรณะบัตรไม่ทำให้ระบบเปิดข้อมูลอัตโนมัติ ต้องผ่านการตรวจและอนุมัติก่อนเสมอ
          </Callout>
        </div>
        <div>
          <div className="card" style={{ margin: 0 }}>
            <div className="ch">
              <h3>สถานะคำขอ</h3>
              {request ? <StatusChip status={request.status} /> : <Chip>ยังไม่มีคำขอ</Chip>}
            </div>
            <p className="sm mut" style={{ margin: 0 }}>
              {request
                ? `ยื่นโดย ${contactById(state, request.cid)?.name} เมื่อ ${formatDateTime(request.created)}`
                : 'สินทรัพย์และข้อมูลทางการเงินยังล็อกอยู่'}
            </p>
          </div>
          <h3 style={{ fontSize: 15 }}>สิทธิ์ของผู้รับรู้ที่จับคู่บัญชีแล้ว</h3>
          <AccessRightsTable />
          <button className="rowl" style={{ margin: 0 }} onClick={() => nav.push('/owner/disclosure')}>
            <span className="ico bl">
              <Icon name="sliders" size={22} />
            </span>
            <span className="tx">
              <b>ขอบเขตการเปิดเผย</b>
              <span>
                {allowedCategories} จาก 8 หมวด · สินทรัพย์ {allowedAssets}/7 ประเภท
              </span>
            </span>
            <Icon name="right" size={18} />
          </button>
          <div className="card" style={{ margin: 0 }}>
            <h3>บันทึกการเข้าถึงข้อมูล</h3>
            {accessLog.length ? (
              accessLog.slice(0, 8).map((a, i) => (
                <div className="log" key={`${a.time}-${i}`}>
                  <div>
                    <div className="sm">{a.act}</div>
                    <div className="tm">
                      {formatDateTime(a.time)} · {a.actor}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="sm mut">ยังไม่มีใครเข้าถึงข้อมูล Legacy</p>
            )}
          </div>
        </div>
      </div>
    </Screen>
  );
}
