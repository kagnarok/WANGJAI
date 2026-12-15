import { AdminReviewScreen } from '@/features/admin/AdminReviewScreen';

export default async function AdminReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminReviewScreen requestId={id} />;
}
