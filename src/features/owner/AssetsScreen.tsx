'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { Callout } from '@/components/ui/Callout';
import { Icon } from '@/components/ui/Icon';
import { ASSET_TYPES } from '@/data/assets';
import { useDemoStore } from '@/store/demo-store';
import type { AssetKey } from '@/types/schema';

export function AssetsScreen() {
  const nav = useAppNavigation();
  const assets = useDemoStore((s) => s.data.assets);

  return (
    <Screen title="ทรัพย์สินและภาระผูกพัน" subtitle="Assets & Liabilities" backHref="/owner/my-life">
      <Callout tone="warn" icon="lock" style={{ marginBottom: 12 }}>
        <b>ห้ามกรอก</b> PIN, Password, CVV, OTP หรือข้อมูลลับสำหรับเข้าสู่บัญชีการเงิน
      </Callout>
      <div className="g2">
        {(Object.entries(ASSET_TYPES) as [AssetKey, (typeof ASSET_TYPES)[AssetKey]][]).map(([key, def]) => {
          const n = (assets[key] || []).length;
          return (
            <button key={key} className="rowl" style={{ margin: 0 }} onClick={() => nav.push(`/owner/assets/${key}`)}>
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
      <p className="xs mut mt">
        การบันทึกทรัพย์สินเป็นการแจ้งข้อมูลให้ผู้รับรู้ทราบเท่านั้น ไม่ใช่การโอนกรรมสิทธิ์หรือแทนพินัยกรรม
      </p>
    </Screen>
  );
}
