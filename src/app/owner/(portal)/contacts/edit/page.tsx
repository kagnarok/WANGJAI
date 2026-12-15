import { Suspense } from 'react';
import { EditContact } from './EditContact';

// `/owner/contacts/edit?id=<contactId>`: contact IDs are created at runtime, so the ID is a query parameter (works with static export).
export default function EditContactPage() {
  return (
    <Suspense fallback={null}>
      <EditContact />
    </Suspense>
  );
}
