import { CATEGORIES, isLockedCategory } from '@/data/categories';
import type { CompletionStatus, Contact, LegacyRequest } from '@/types/domain';
import type { CategoryKey } from '@/types/schema';
import type { DemoDomainState } from './types';

type S = DemoDomainState;

export const ownerName = (s: S): string => 'คุณ' + (s.data.personal.name || 'เจ้าของบัญชี');

export const contactById = (s: S, id?: string | null): Contact | undefined => s.contacts.find((c) => c.id === id);

export const activeContacts = (s: S): Contact[] => s.contacts.filter((c) => c.status === 'active');

/** The contact the "contact" role is currently acting as. */
export const currentContact = (s: S): Contact | undefined => contactById(s, s.actAs);

export const assetCount = (s: S): number => Object.values(s.data.assets).reduce((a, l) => a + (l || []).length, 0);

export function categoryStatus(s: S, key: CategoryKey): CompletionStatus {
  if (key === 'assets') return s.meta.assets ? (assetCount(s) ? 'Completed' : 'Draft') : 'empty';
  return s.meta[key]?.status || 'empty';
}

export const progressPercent = (s: S): number =>
  Math.round(
    (CATEGORIES.reduce((a, c) => a + ({ Completed: 1, Draft: 0.5, empty: 0 }[categoryStatus(s, c.key)] || 0), 0) /
      CATEGORIES.length) *
      100,
  );

export const failedDeliveryCount = (s: S): number =>
  s.notis.flatMap((n) => n.deliveries).filter((d) => d.status === 'Failed').length;

export const openRequest = (s: S): LegacyRequest | undefined =>
  s.requests.find((r) => ['Pending Review', 'Need More Information'].includes(r.status));

/** Whether the current contact may open a category (paired, allowed by owner, and unlocked if financial). */
export function canSeeCategory(s: S, key: CategoryKey): boolean {
  const c = currentContact(s);
  return !!c && c.status === 'active' && !!c.paired && !!s.disclosure[key] && (!isLockedCategory(key) || s.legacy);
}
