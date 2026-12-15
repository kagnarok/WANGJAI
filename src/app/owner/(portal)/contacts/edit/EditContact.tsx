'use client';
import { useSearchParams } from 'next/navigation';
import { ContactFormScreen } from '@/features/owner/ContactFormScreen';

export function EditContact() {
  const id = useSearchParams().get('id') ?? '';
  return <ContactFormScreen contactId={id} />;
}
