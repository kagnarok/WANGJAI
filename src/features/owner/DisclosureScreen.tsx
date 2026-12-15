'use client';

import { useState } from 'react';
import { useAppNavigation, useUnsavedChangesGuard } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { useFaceVerification } from '@/components/overlays/useFaceVerification';
import { Callout } from '@/components/ui/Callout';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Toggle } from '@/components/ui/Toggle';
import { ASSET_TYPES } from '@/data/assets';
import { CATEGORIES, isLockedCategory } from '@/data/categories';
import { clone } from '@/lib/format';
import { useDemoStore, type DisclosureDraft } from '@/store/demo-store';
import { toast } from '@/store/toast-store';
import type { AssetKey, CategoryKey } from '@/types/schema';

const BACK = '/owner/my-life';
const rowStyle = { padding: '10px 0', borderBottom: '1px solid var(--line)' };

/** Owner chooses which categories a paired contact sees, and which asset types unlock after approval. */
export function DisclosureScreen() {
  const nav = useAppNavigation();
  const verify = useFaceVerification();
  const disclosure = useDemoStore((s) => s.disclosure);
  const discAsset = useDemoStore((s) => s.discAsset);
  const saveDisclosure = useDemoStore((s) => s.saveDisclosure);

  const [initial] = useState<DisclosureDraft>(() => ({ categories: clone(disclosure), assets: clone(discAsset) }));
  const [draft, setDraft] = useState<DisclosureDraft>(() => clone(initial));
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useUnsavedChangesGuard(dirty);

  const toggleCategory = (k: CategoryKey) =>
    setDraft((d) => ({ ...d, categories: { ...d.categories, [k]: !d.categories[k] } }));
  const toggleAsset = (k: AssetKey) => setDraft((d) => ({ ...d, assets: { ...d.assets, [k]: !d.assets[k] } }));

  const save = () => {
    if (!dirty) return toast('ไม่มีการเปลี่ยนแปลง');
    verify('บันทึกขอบเขตการเปิดเผยข้อมูล', () => {
      saveDisclosure(draft);
      nav.backAfterSave(BACK);
    });
  };

  return (
    <Screen title="สิทธิ์การเข้าถึงของผู้รับรู้" subtitle="ข้อมูลที่อนุญาต และสินทรัพย์ที่ปลดล็อกหลังอนุมัติ" backHref={BACK}>
      <Callout tone="info" style={{ marginBottom: 12 }}>
        ผู้รับรู้ที่จับคู่บัญชีแล้วเข้าถึงหมวดที่เปิดไว้ได้ทันที ยกเว้น<b>สินทรัพย์และข้อมูลทางการเงิน</b> ที่ปลดล็อกเฉพาะรายการที่คุณอนุญาต
        หลังเจ้าหน้าที่อนุมัติคำขอพร้อมใบมรณะบัตร
      </Callout>
      <div className="g2">
        <div className="card" style={{ margin: 0 }}>
          <h3>เข้าถึงได้หลังจับคู่บัญชี</h3>
          {CATEGORIES.filter((c) => !isLockedCategory(c.key)).map((c) => (
            <div className="row" style={rowStyle} key={c.key}>
              <span className="ico" style={{ width: 36, height: 36 }}>
                <Icon name={c.icon} size={18} />
              </span>
              <span style={{ flex: 1 }}>{c.name}</span>
              <Toggle on={!!draft.categories[c.key]} label={c.name} onChange={() => toggleCategory(c.key)} />
            </div>
          ))}
          <p className="xs mut" style={{ marginBottom: 0 }}>
            เอกสารประเภทการเงิน/สินทรัพย์ (ประกัน โฉนด ทะเบียนรถ ธนาคาร หนี้สิน) ล็อกไว้จนกว่าจะอนุมัติ
          </p>
        </div>
        <div className="card" style={{ margin: 0 }}>
          <div className="ch">
            <h3>ปลดล็อกหลังอนุมัติ</h3>
            <Chip tone="c-bad">
              <Icon name="lock" size={13} /> ล็อกไว้
            </Chip>
          </div>
          <div className="row" style={rowStyle}>
            <span className="ico" style={{ width: 36, height: 36 }}>
              <Icon name="coins" size={18} />
            </span>
            <span style={{ flex: 1 }}>
              <b>สินทรัพย์และข้อมูลทางการเงิน</b>
            </span>
            <Toggle on={!!draft.categories.assets} label="สินทรัพย์" onChange={() => toggleCategory('assets')} />
          </div>
          {draft.categories.assets &&
            (Object.entries(ASSET_TYPES) as [AssetKey, (typeof ASSET_TYPES)[AssetKey]][]).map(([k, a]) => (
              <div
                className="row"
                style={{ padding: '8px 0 8px 14px', borderBottom: '1px dashed var(--line)' }}
                key={k}
              >
                <span style={{ flex: 1 }} className="sm">
                  <Icon name={a.ic} size={15} /> {a.n}
                </span>
                <Toggle on={!!draft.assets[k]} label={a.n} onChange={() => toggleAsset(k)} />
              </div>
            ))}
        </div>
      </div>
      <p className="wm">Open Decision: แม้ตั้งค่า All Assets จะยกเว้นเป็นรายรายการได้หรือไม่ — เดโมให้เลือกเป็นรายหมวด</p>
      <div className="actbar">
        <button className="btn ol" onClick={() => nav.back(BACK)}>
          ยกเลิก
        </button>
        <span className="sp" />
        <button className="btn" onClick={save}>
          <Icon name="face" size={19} /> บันทึก
        </button>
      </div>
    </Screen>
  );
}
