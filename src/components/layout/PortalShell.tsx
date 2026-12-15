'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { NAV, ROLE_LABELS, isNavActive } from '@/config/navigation';
import { initials } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { currentContact, failedDeliveryCount, ownerName } from '@/store/selectors';
import type { Role } from '@/types/domain';
import { useAppNavigation } from './NavigationGuard';

/** Sidebar (wide layouts) and bottom tabs (narrow layouts) around the screens of one role. */
export function PortalShell({ role, children }: { role: Role; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const nav = useAppNavigation();
  const state = useDemoStore();
  const setLastPath = useDemoStore((s) => s.setLastPath);

  // Remember where this role was, so the role switcher can return to it.
  useEffect(() => setLastPath(role, pathname), [role, pathname, setLastPath]);

  // The owner portal is only available after sign-in.
  const blocked = role === 'owner' && !state.onboarded;
  useEffect(() => {
    if (blocked) router.replace('/owner/welcome');
  }, [blocked, router]);
  if (blocked) return null;

  const items = NAV[role];
  const failed = role === 'owner' ? failedDeliveryCount(state) : 0;
  const who =
    role === 'owner' ? ownerName(state) : role === 'contact' ? currentContact(state)?.name || '' : 'เจ้าหน้าที่ตรวจสอบ';

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <div className="logo">
            <Icon name="heart" size={22} />
          </div>
          <div>
            <b>WANGJAI</b>
            <span>วางใจ</span>
          </div>
        </div>
        <div className="nav">
          {items.map((item) => (
            <button
              key={item.href}
              className={isNavActive(item, pathname) ? 'on' : ''}
              onClick={() => nav.root(item.href)}
            >
              <Icon name={item.icon} />
              {item.label}
              {item.href === '/owner/notifications' && failed > 0 && <span className="cnt">{failed}</span>}
            </button>
          ))}
        </div>
        <div className="who">
          <div className="av" style={{ width: 36, height: 36, fontSize: 14 }}>
            {initials(who)}
          </div>
          <div>
            <b>{who}</b>
            <span className="mut xs">{ROLE_LABELS[role]}</span>
          </div>
          {role === 'owner' && (
            <button
              className="ibtn"
              style={{ marginLeft: 'auto' }}
              title="ล็อกแอป"
              aria-label="ล็อกแอป"
              onClick={() => nav.reset('/owner/login')}
            >
              <Icon name="logout" size={17} />
            </button>
          )}
        </div>
      </aside>
      <div className="main">
        {children}
        <nav className="tabs">
          {items.slice(0, 4).map((item) => (
            <button
              key={item.href}
              className={isNavActive(item, pathname) ? 'on' : ''}
              onClick={() => nav.root(item.href)}
            >
              <Icon name={item.icon} size={22} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
