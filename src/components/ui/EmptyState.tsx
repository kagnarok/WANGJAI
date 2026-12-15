import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icon-paths';

interface EmptyStateProps {
  icon: IconName;
  title: string;
  text: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ icon, title, text, action }: EmptyStateProps) {
  return (
    <div className="empty">
      <div className="ico">
        <Icon name={icon} size={26} />
      </div>
      <b>{title}</b>
      <p className="sm" style={{ margin: '4px 0 12px' }}>
        {text}
      </p>
      {action}
    </div>
  );
}
