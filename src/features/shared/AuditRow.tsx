import { Icon } from '@/components/ui/Icon';
import { AUDIT_KINDS } from '@/config/status';
import { formatDateTime } from '@/lib/format';
import type { AuditEntry } from '@/types/domain';

export function AuditRow({
  entry,
  iconSize = 17,
  showDetail = true,
}: {
  entry: AuditEntry;
  iconSize?: number;
  showDetail?: boolean;
}) {
  return (
    <div className="log">
      <span className="ico" style={{ width: iconSize * 2, height: iconSize * 2 }}>
        <Icon name={AUDIT_KINDS[entry.kind]?.[1] ?? 'info'} size={iconSize} />
      </span>
      <div style={{ flex: 1 }}>
        <div>{entry.act}</div>
        {showDetail && entry.det && <div className="xs mut">{entry.det}</div>}
        <div className="tm">
          {formatDateTime(entry.time)} · {entry.actor}
        </div>
      </div>
    </div>
  );
}
