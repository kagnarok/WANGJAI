import type { CategoryKey } from '@/types/schema';

/** Screen that edits a My Life category. */
export const categoryHref = (key: CategoryKey): string =>
  key === 'assets' ? '/owner/assets' : `/owner/my-life/${key}`;
