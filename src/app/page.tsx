import { redirect } from 'next/navigation';
import { initialPaths } from '@/config/navigation';

/** The app always opens on the owner welcome screen. */
export default function RootPage() {
  redirect(initialPaths.owner);
}
