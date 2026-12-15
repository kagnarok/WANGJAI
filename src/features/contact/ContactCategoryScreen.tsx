'use client';

import { ReadOnlyFields } from '@/components/forms/ReadOnlyFields';
import { Screen } from '@/components/layout/Screen';
import { Callout } from '@/components/ui/Callout';
import { Icon } from '@/components/ui/Icon';
import { ASSET_TYPES } from '@/data/assets';
import { FINANCIAL_DOC_TYPES, categoryName } from '@/data/categories';
import { SECTIONS } from '@/data/sections';
import { formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { toast } from '@/store/toast-store';
import { canSeeCategory, currentContact } from '@/store/selectors';
import type { AssetKey, CategoryKey, Ctx, SectionKey } from '@/types/schema';
import { AccessDenied } from './components/AccessDenied';

const DOC_FIELDS = SECTIONS.docs.fields[0].fields || [];

function AssetsView() {
  const { data, discAsset } = useDemoStore();
  return (
    <>
      {(Object.entries(ASSET_TYPES) as [AssetKey, (typeof ASSET_TYPES)[AssetKey]][]).map(([key, def]) => {
        const items = data.assets[key] || [];
        return (
          <div key={key}>
            <h4 className="vgrp">{def.n}</h4>
            {!discAsset[key] ? (
              <p className="mut sm" style={{ margin: '4px 0' }}>
                เจ้าของไม่ได้อนุญาตให้เปิดเผย
              </p>
            ) : items.length ? (
              items.map((it, i) => (
                <div className="vitem" key={i}>
                  <ReadOnlyFields fields={def.fields} ctx={it} />
                </div>
              ))
            ) : (
              <p className="mut sm" style={{ margin: '4px 0' }}>
                ไม่มีรายการ
              </p>
            )}
          </div>
        );
      })}
    </>
  );
}

function DocumentsView() {
  const { data, legacy, log, actAs, contacts } = useDemoStore();
  const actor = contacts.find((c) => c.id === actAs)?.name || '';
  const all: Ctx[] = data.docs.items || [];
  const isHidden = (dtype: string) => FINANCIAL_DOC_TYPES.includes(dtype) && !legacy;
  const hiddenCount = all.filter((it) => isHidden(it.dtype)).length;

  const download = (title: string) => {
    log(actor, 'access', `ดาวน์โหลดเอกสาร “${title}” (Legacy)`);
    toast('ตรวจสิทธิ์ผ่าน · บันทึกการดาวน์โหลดแล้ว (เดโมไม่ดาวน์โหลดไฟล์จริง)', 'ok');
  };

  return (
    <>
      {all.length ? (
        all.map((it, i) =>
          isHidden(it.dtype) ? null : (
            <div className="vitem" key={i}>
              <ReadOnlyFields fields={DOC_FIELDS} ctx={it} />
              <div className="vrow">
                <span>วันที่อัปโหลด</span>
                <b>{it.up ? formatDateTime(it.up) : '—'}</b>
              </div>
              <div style={{ padding: '8px 0' }}>
                <button className="btn ghost sm" onClick={() => download(it.title)}>
                  <Icon name="download" size={16} /> ดาวน์โหลด (จำลอง)
                </button>
              </div>
            </div>
          ),
        )
      ) : (
        <p className="mut">ไม่มีเอกสาร</p>
      )}
      {hiddenCount > 0 && (
        <Callout tone="warn" icon="lock" small className="mt">
          เอกสารทางการเงิน/สินทรัพย์ {hiddenCount} รายการล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ
        </Callout>
      )}
    </>
  );
}

/** Last messages are not shown here: they open per recipient on /contact/memories. */
const LEGACY_FIELDS = SECTIONS.legacy.fields.filter((f) => f.k !== 'msgs');

function SectionView({ sectionKey }: { sectionKey: SectionKey }) {
  const data = useDemoStore((s) => s.data[sectionKey]);
  if (sectionKey === 'legacy')
    return (
      <>
        <ReadOnlyFields fields={LEGACY_FIELDS} ctx={data} />
        <Callout tone="info" icon="heart" small className="mt">
          ข้อความสุดท้ายและวิดีโอแสดงในหน้า “ความทรงจำสุดท้าย” เฉพาะผู้รับที่เจ้าของเลือก หลังคำขอได้รับอนุมัติ
        </Callout>
      </>
    );
  return <ReadOnlyFields fields={SECTIONS[sectionKey].fields} ctx={data} />;
}

/** Read-only view of one category, shown to a paired contact if the owner allows it. */
export function ContactCategoryScreen({ category }: { category: CategoryKey }) {
  const state = useDemoStore();
  if (!currentContact(state) || !canSeeCategory(state, category)) {
    return (
      <Screen title="ไม่มีสิทธิ์" backHref="/contact">
        <AccessDenied title="ไม่มีสิทธิ์เข้าถึงหมวดนี้" />
      </Screen>
    );
  }

  return (
    <Screen title={categoryName(category)} subtitle="อ่านอย่างเดียว · ตามสิทธิ์ที่เจ้าของอนุญาต" backHref="/contact">
      <div className="card">
        {category === 'assets' ? (
          <AssetsView />
        ) : category === 'docs' ? (
          <DocumentsView />
        ) : (
          <SectionView sectionKey={category} />
        )}
      </div>
    </Screen>
  );
}
