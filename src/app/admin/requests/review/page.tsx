import { Suspense } from 'react';
import { ReviewRequest } from './ReviewRequest';

// `/admin/requests/review?id=<requestId>`: request IDs are created at runtime, so the ID is a query parameter (works with static export).
export default function AdminReviewPage() {
  return (
    <Suspense fallback={null}>
      <ReviewRequest />
    </Suspense>
  );
}
