'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { Callout } from '@/components/ui/Callout';
import { Icon } from '@/components/ui/Icon';
import { ASSET_TYPES } from '@/data/assets';
import { assetRows } from '@/lib/portfolio';
import { useDemoStore } from '@/store/demo-store';
import type { AssetKey } from '@/types/schema';
import { PortfolioSummaryCard } from './components/PortfolioSummaryCard';

export function AssetsScreen() {
  const nav = useAppNavigation();
  const assets = useDemoStore((s) => s.data.assets);

  return (
    <Screen title="ทรัพย์สินและภาระผูกพัน" subtitle="Assets & Liabilities" backHref="/owner/my-life">
      <div className="split">
        <div>
          <div className="g2">
            {(Object.entries(ASSET_TYPES) as [AssetKey, (typeof ASSET_TYPES)[AssetKey]][]).map(([key, def]) => {
              const n = (assets[key] || []).length;
              return (
                <button
                  key={key}
                  className="rowl big"
                  style={{ margin: 0 }}
                  onClick={() => nav.push(`/owner/assets/${key}`)}
                >
                  <span className="ico">
                    <Icon name={def.ic} size={22} />
                  </span>
                  <span className="tx">
                    <b>{def.n}</b>
                    <span>{n ? `${n} รายการ` : 'ยังไม่มีรายการ'}</span>
                  </span>
                  <Icon name="right" size={18} />
                </button>
              );
            })}
          </div>
          <p className="xs mut">การบันทึกทรัพย์สินเป็นการแจ้งข้อมูลให้ผู้รับรู้ทราบเท่านั้น ไม่ใช่การโอนกรรมสิทธิ์หรือแทนพินัยกรรม</p>
        </div>
        <div>
          <button className="rowl scan-card" onClick={() => nav.push('/owner/assets/scan')}>
            <span className="ico">
              <Icon name="chip" size={22} />
            </span>
            <span className="tx">
              <b>ถ่ายปุ๊บ จัดพอร์ตปั๊บ</b>
              <span>ถ่ายรูปเอกสาร ให้ AI กรอกข้อมูลและจัดหมวดให้ (จำลอง)</span>
            </span>
            <Icon name="right" size={18} />
          </button>
          <Callout tone="warn" icon="lock">
            <b>ห้ามกรอก</b> PIN, Password, CVV, OTP หรือข้อมูลลับสำหรับเข้าสู่บัญชีการเงิน
          </Callout>
          <div>
            <PortfolioSummaryCard title="สรุปพอร์ตทั้งหมด" rows={assetRows(assets)} empty="ยังไม่มีทรัพย์สินที่บันทึก" />
          </div>
        </div>
      </div>
    </Screen>
  );
}
