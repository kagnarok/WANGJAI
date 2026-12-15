import type { ReactNode } from 'react';
import { STATUS_CHIPS } from '@/config/status';

export function Chip({ tone, children }: { tone?: string; children: ReactNode }) {
  return <span className={`chip ${tone ?? ''}`.trim()}>{children}</span>;
}

/** Chip showing the label of a known status key (Completed, Pending Review, Sent, ...). */
export function StatusChip({ status }: { status: string }) {
  const [label, tone] = STATUS_CHIPS[status] ?? [status, ''];
  return <Chip tone={tone}>{label}</Chip>;
}
