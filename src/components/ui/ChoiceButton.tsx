import type { ReactNode } from 'react';
import { UNDECIDED } from '@/data/options';

interface ChoiceButtonProps {
  selected: boolean;
  /** `checkbox` allows several selections, `radio` only one. */
  kind: 'radio' | 'checkbox';
  onClick: () => void;
  /** Value of the choice, used to style the "undecided" option. */
  value?: string;
  children: ReactNode;
}

export function ChoiceButton({ selected, kind, onClick, value, children }: ChoiceButtonProps) {
  const cls = ['opt', kind === 'checkbox' && 'ck', value === UNDECIDED && 'und', selected && 'on']
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} role={kind} aria-checked={selected} onClick={onClick}>
      <span className="bul" />
      {children}
    </button>
  );
}
