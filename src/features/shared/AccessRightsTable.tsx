'use client';

import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { ACCESS_RIGHTS } from '@/config/legacy-flow';
import { useDemoStore } from '@/store/demo-store';

/** What a paired contact can see now, and what stays locked until a Legacy request is approved. */
export function AccessRightsTable() {
  const unlocked = useDemoStore((s) => s.legacy);
  return (
    <div className="card" style={{ margin: 0, padding: '6px 16px' }}>
      {ACCESS_RIGHTS.map((r, i) => (
        <div className="dl" key={r.name} style={i === 0 ? { borderTop: 0 } : undefined}>
          <span>{r.name}</span>
          {r.locked && !unlocked ? (
            <Chip tone="c-bad">
              <Icon name="lock" size={13} /> ล็อกไว้
            </Chip>
          ) : r.locked ? (
            <Chip tone="c-ok">ปลดล็อกแล้ว</Chip>
          ) : (
            <Chip tone="c-ok">
              <Icon name="check" size={13} /> ได้
            </Chip>
          )}
        </div>
      ))}
    </div>
  );
}
