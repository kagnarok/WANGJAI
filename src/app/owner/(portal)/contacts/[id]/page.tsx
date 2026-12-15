import { ContactFormScreen } from '@/features/owner/ContactFormScreen';

export default async function EditContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ContactFormScreen contactId={id} />;
}
