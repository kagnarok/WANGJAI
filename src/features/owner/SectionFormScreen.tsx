'use client';

import { Screen } from '@/components/layout/Screen';
import { SECTIONS } from '@/data/sections';
import { useDemoStore } from '@/store/demo-store';
import { categoryStatus } from '@/store/selectors';
import type { SectionKey } from '@/types/schema';
import { RecordForm } from './components/RecordForm';

export function SectionFormScreen({ sectionKey }: { sectionKey: SectionKey }) {
  const def = SECTIONS[sectionKey];
  const state = useDemoStore();

  return (
    <Screen title={def.n} subtitle={def.en} backHref="/owner/my-life">
      <RecordForm
        key={sectionKey}
        title={def.n}
        fields={def.fields}
        initial={state.data[sectionKey] || {}}
        backHref="/owner/my-life"
        status={categoryStatus(state, sectionKey)}
        updated={state.meta[sectionKey]?.updated}
        history={state.hist[sectionKey]}
        draftable
        onCommit={(draft) => state.saveSection(sectionKey, draft)}
      />
    </Screen>
  );
}
