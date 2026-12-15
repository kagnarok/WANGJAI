import type { CSSProperties, ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icon-paths';

type Tone = 'info' | 'warn' | 'error' | 'ok';

const TONE_CLASS: Record<Tone, string> = { info: 'i', warn: 'w', error: 'e', ok: 'o' };
const TONE_ICON: Record<Tone, IconName> = { info: 'info', warn: 'alert', error: 'alert', ok: 'check' };

interface CalloutProps {
  tone?: Tone;
  icon?: IconName;
  small?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function Callout({ tone = 'info', icon, small, className = '', style, children }: CalloutProps) {
  return (
    <div className={`bx ${TONE_CLASS[tone]} ${small ? 'sm' : ''} ${className}`.trim()} style={style}>
      <Icon name={icon ?? TONE_ICON[tone]} size={18} />
      <span>{children}</span>
    </div>
  );
}
