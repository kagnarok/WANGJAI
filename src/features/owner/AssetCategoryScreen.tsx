'use client';

import { Screen } from '@/components/layout/Screen';
import { ASSET_TYPES } from '@/data/assets';
import { useDemoStore } from '@/store/demo-store';
import type { AssetKey, FieldDef } from '@/types/schema';
import { RecordForm } from './components/RecordForm';

export function AssetCategoryScreen({ assetKey }: { assetKey: AssetKey }) {
  const def = ASSET_TYPES[assetKey];
  const items = useDemoStore((s) => s.data.assets[assetKey]) || [];
  const updated = useDemoStore((s) => s.meta.assets?.updated);
  const save = useDemoStore((s) => s.saveAssetCategory);

  const fields: FieldDef[] = [{ k: 'items', l: def.n, t: 'list', one: 'รายการ', title: def.title, fields: def.fields }];

  return (
    <Screen title={def.n} subtitle="ทรัพย์สินและภาระผูกพัน" backHref="/owner/assets">
      <RecordForm
        key={assetKey}
        title={def.n}
        fields={fields}
        initial={{ items }}
        backHref="/owner/assets"
        updated={updated}
        onCommit={(draft) => save(assetKey, draft.items || [])}
      />
    </Screen>
  );
}
