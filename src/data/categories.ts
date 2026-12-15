import type { IconName } from '@/components/ui/icon-paths';
import type { CategoryKey } from '@/types/schema';

export interface Category {
  key: CategoryKey;
  name: string;
  icon: IconName;
}

/** The eight My Life categories, in display order. */
export const CATEGORIES: Category[] = [
  { key: 'personal', name: 'ข้อมูลส่วนตัว', icon: 'user' },
  { key: 'health', name: 'ประวัติสุขภาพ', icon: 'pulse' },
  { key: 'care', name: 'ความประสงค์ด้านการรักษา', icon: 'med' },
  { key: 'donation', name: 'ความประสงค์ในการบริจาค', icon: 'gift' },
  { key: 'funeral', name: 'ความประสงค์หลังเสียชีวิต', icon: 'lotus' },
  { key: 'assets', name: 'ทรัพย์สินและภาระผูกพัน', icon: 'coins' },
  { key: 'docs', name: 'เอกสารสำคัญ', icon: 'file' },
  { key: 'legacy', name: 'เรื่องราวและสิ่งที่ฝากไว้', icon: 'book' },
];

export const categoryName = (key: CategoryKey): string => CATEGORIES.find((c) => c.key === key)?.name ?? key;

/** Assets and financial data stay locked for contacts until a Legacy request is approved. */
export const isLockedCategory = (key: CategoryKey): boolean => key === 'assets';

/** Document types treated as financial, hence locked together with assets. */
export const FINANCIAL_DOC_TYPES = [
  'เอกสารประกันชีวิต',
  'โฉนดที่ดิน/เอกสารสิทธิ์',
  'ทะเบียนรถ',
  'เอกสารธนาคารและการลงทุน',
  'เอกสารหนี้สิน',
];
