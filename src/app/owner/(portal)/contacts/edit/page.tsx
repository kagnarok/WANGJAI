'use client';
import { WithSearchParam } from '@/components/layout/WithSearchParam';
import { ContactFormScreen } from '@/features/owner/ContactFormScreen';

// Without `?id=` this page must not turn into the "add contact" form, so pass an id that never exists.
const MISSING = 'missing';

/** `/owner/contacts/edit?id=<contactId>` */
export default function EditContactPage() {
  return <WithSearchParam name="id">{(id) => <ContactFormScreen contactId={id || MISSING} />}</WithSearchParam>;
}
