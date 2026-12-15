import { notFound } from 'next/navigation';
import { SECTIONS } from '@/data/sections';
import { SectionFormScreen } from '@/features/owner/SectionFormScreen';
import type { SectionKey } from '@/types/schema';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SECTIONS).map((section) => ({ section }));

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!(section in SECTIONS)) notFound();
  return <SectionFormScreen sectionKey={section as SectionKey} />;
}
