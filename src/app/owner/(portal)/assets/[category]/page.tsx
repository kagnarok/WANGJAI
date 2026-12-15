import { notFound } from 'next/navigation';
import { ASSET_TYPES } from '@/data/assets';
import { AssetCategoryScreen } from '@/features/owner/AssetCategoryScreen';
import type { AssetKey } from '@/types/schema';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(ASSET_TYPES).map((category) => ({ category }));

export default async function AssetCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!(category in ASSET_TYPES)) notFound();
  return <AssetCategoryScreen assetKey={category as AssetKey} />;
}
