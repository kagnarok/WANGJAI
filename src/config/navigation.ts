import type { IconName } from '@/components/ui/icon-paths';
import type { Role } from '@/types/domain';

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Path prefixes that also highlight this item. */
  also?: string[];
}

/** Where each role lands first (and after a demo reset). */
export const initialPaths: Record<Role, string> = {
  owner: '/owner/welcome',
  contact: '/contact',
  admin: '/admin',
};

export const NAV: Record<Role, NavItem[]> = {
  owner: [
    { href: '/owner', label: 'หน้าหลัก', icon: 'home' },
    { href: '/owner/my-life', label: 'ข้อมูลของฉัน', icon: 'user', also: ['/owner/assets'] },
    { href: '/owner/contacts', label: 'ผู้รับรู้', icon: 'users' },
    { href: '/owner/access', label: 'การเข้าถึง', icon: 'lock', also: ['/owner/disclosure'] },
    { href: '/owner/notifications', label: 'แจ้งเตือน', icon: 'bell' },
    { href: '/owner/audit', label: 'ประวัติ (Audit)', icon: 'list' },
  ],
  contact: [
    { href: '/contact', label: 'หน้าหลัก', icon: 'home', also: ['/contact/data', '/contact/memories'] },
    { href: '/contact/request', label: 'คำขอเข้าถึง', icon: 'file' },
    { href: '/contact/inbox', label: 'แจ้งเตือน', icon: 'bell' },
  ],
  admin: [
    { href: '/admin', label: 'คำขอ Legacy', icon: 'file', also: ['/admin/requests'] },
    { href: '/admin/audit', label: 'Audit Log', icon: 'list' },
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'เจ้าของบัญชี (Owner)',
  contact: 'ผู้รับรู้ (Trusted Contact)',
  admin: 'เจ้าหน้าที่ (Admin/Verifier)',
};

export const ROLE_TABS: { role: Role; label: string }[] = [
  { role: 'owner', label: 'เจ้าของบัญชี' },
  { role: 'contact', label: 'ผู้รับรู้' },
  { role: 'admin', label: 'เจ้าหน้าที่' },
];

export const isNavActive = (item: NavItem, pathname: string): boolean =>
  pathname === item.href || (item.also || []).some((p) => pathname === p || pathname.startsWith(p + '/'));

export const roleOfPath = (pathname: string): Role | null => {
  const seg = pathname.split('/')[1];
  return seg === 'owner' || seg === 'contact' || seg === 'admin' ? seg : null;
};
