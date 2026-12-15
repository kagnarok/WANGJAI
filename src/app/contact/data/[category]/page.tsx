import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/data/categories';
import { ContactCategoryScreen } from '@/features/contact/ContactCategoryScreen';
import type { CategoryKey } from '@/types/schema';

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.key }));

export default async function ContactCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!CATEGORIES.some((c) => c.key === category)) notFound();
  return <ContactCategoryScreen category={category as CategoryKey} />;
}
