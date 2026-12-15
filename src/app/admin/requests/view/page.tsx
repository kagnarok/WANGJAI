'use client';
import { WithSearchParam } from '@/components/layout/WithSearchParam';
import { AdminReviewScreen } from '@/features/admin/AdminReviewScreen';

/** `/admin/requests/view?id=<requestId>` */
export default function AdminReviewPage() {
  return <WithSearchParam name="id">{(id) => <AdminReviewScreen requestId={id} />}</WithSearchParam>;
}
