import type { IconName } from '@/components/ui/icon-paths';

/** Free-form record that holds the values of one schema-driven form. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Ctx = Record<string, any>;

export type FieldType =
  | 'text'
  | 'tel'
  | 'email'
  | 'date'
  | 'number'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checks'
  | 'file'
  | 'contact'
  | 'contacts'
  | 'list'
  | 'group'
  | 'note';

export interface FieldDef {
  /** Key inside the record. Absent for presentational fields (group, note). */
  k?: string;
  /** Label. */
  l?: string;
  t: FieldType;
  req?: boolean;
  full?: boolean;
  opts?: string[];
  ph?: string;
  hint?: string;
  /** Hide the field unless this returns true. */
  show?: (ctx: Ctx) => boolean;
  /** `accept` attribute of a `file` input, e.g. `audio/*,video/*`. */
  accept?: string;
  /** Date must not be in the future. */
  past?: boolean;
  /** Mask the value when displayed. */
  mask?: boolean;
  /** Bank / investment account number format. */
  acc?: boolean;
  /** National ID / passport number (format depends on `idType`). */
  idn?: boolean;
  /** Text of a `note` field. */
  x?: string;
  /** Render a `note` field as a warning. */
  w?: boolean;
  /** Highlights the field for review and shows this message (e.g. a low-confidence AI value). */
  flag?: string;
  // list-only
  fields?: FieldDef[];
  one?: string;
  order?: boolean;
  call?: string;
  title?: (item: Ctx) => string;
}

export type SectionKey = 'personal' | 'health' | 'care' | 'donation' | 'funeral' | 'docs' | 'legacy';

export interface SectionDef {
  n: string;
  en: string;
  ic: IconName;
  listOnly?: string;
  fields: FieldDef[];
}

export type AssetKey = 'bank' | 'insurance' | 'realestate' | 'vehicle' | 'invest' | 'debt' | 'other';

export interface AssetDef {
  n: string;
  ic: IconName;
  title: (item: Ctx) => string;
  fields: FieldDef[];
}

export type CategoryKey = SectionKey | 'assets';
