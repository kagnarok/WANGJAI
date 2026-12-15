'use client';
import { useSearchParams } from 'next/navigation';
import { AdminReviewScreen } from '@/features/admin/AdminReviewScreen';

export function ReviewRequest() {
  const id = useSearchParams().get('id') ?? '';
  return <AdminReviewScreen requestId={id} />;
}
