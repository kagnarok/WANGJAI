import { Chip } from './Chip';
import { Icon } from './Icon';

/** Demo badge required on every simulated AI result. */
export function DemoBadge() {
  return (
    <Chip tone="c-warn">
      <Icon name="chip" size={13} /> ผลจำลอง (Demo)
    </Chip>
  );
}
