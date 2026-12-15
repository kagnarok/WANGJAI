import { RELEASE_WHEN } from '@/data/sections';
import type { DemoDomainState } from '@/store/types';
import type { Ctx } from '@/types/schema';

/** One last message ("ความทรงจำสุดท้าย") as a given contact sees it. */
export interface LastMessage {
  /** Index in `data.legacy.msgs`. */
  index: number;
  item: Ctx;
  /** ISO time the message opens for its recipients. */
  opensAt: string;
  isOpen: boolean;
}

/** Demo clock: real time plus the shift set by "ข้ามเวลา (เดโม)". */
export const demoNow = (s: Pick<DemoDomainState, 'clockShift'>): number => Date.now() + (s.clockShift || 0);

/** Local midnight of a `YYYY-MM-DD` date, `years` later. */
function dateAt(d: string, years = 0): number {
  const [y, m, dd] = d.slice(0, 10).split('-').map(Number);
  return new Date(y + years, m - 1, dd).getTime();
}

/** The approved Legacy request and the time it was approved, if any. */
function approval(s: DemoDomainState): { death: string; time: number } | null {
  if (!s.legacy) return null;
  for (const r of s.requests) {
    if (r.status !== 'Approved') continue;
    const h = r.history.find((x) => x.status === 'Approved');
    return { death: r.death, time: new Date(h?.time || r.created).getTime() };
  }
  return null;
}

/**
 * When a message opens. Nothing opens before the Legacy request is approved,
 * so later dates are measured from the death date but never come before approval.
 */
function opensAt(item: Ctx, approvedAt: number, death: string): number {
  if (item.when === RELEASE_WHEN[1] && death) return Math.max(approvedAt, dateAt(death, 1));
  if (item.when === RELEASE_WHEN[2] && item.on) return Math.max(approvedAt, dateAt(item.on));
  return approvedAt;
}

/**
 * Last messages addressed to `contactId`, in the owner's order.
 * Empty until a Legacy request is approved, so a contact cannot learn that messages exist while the owner is alive.
 * Only messages whose `see` list names the contact are returned.
 */
export function lastMessagesFor(s: DemoDomainState, contactId: string): LastMessage[] {
  const a = approval(s);
  if (!a) return [];
  const now = demoNow(s);
  const msgs: Ctx[] = s.data.legacy.msgs || [];
  return msgs.flatMap((item, index) => {
    if (!(item.see || []).includes(contactId)) return [];
    const at = opensAt(item, a.time, a.death);
    return [{ index, item, opensAt: new Date(at).toISOString(), isOpen: at <= now }];
  });
}
