'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/store/demo-store';
import { failedDeliveryCount } from '@/store/selectors';
import { useAppNavigation } from './NavigationGuard';
import { usePathname } from 'next/navigation';
import { roleOfPath } from '@/config/navigation';

interface ScreenProps {
  title: string;
  subtitle?: string;
  /** Where the back button goes when there is no in-app history. Omit on top-level screens. */
  backHref?: string;
  children: ReactNode;
}

/** Page chrome: gradient header (narrow), title row (wide) and the scrollable body. */
export function Screen({ title, subtitle, backHref, children }: ScreenProps) {
  const nav = useAppNavigation();
  const role = roleOfPath(usePathname());
  const failed = useDemoStore(failedDeliveryCount);
  const bellHref = role === 'owner' ? '/owner/notifications' : role === 'contact' ? '/contact/inbox' : null;
  const back = backHref ? () => nav.back(backHref) : null;

  return (
    <>
      <header className="hdr">
        {back ? (
          <button className="hb" aria-label="ย้อนกลับ" onClick={back}>
            <Icon name="left" />
          </button>
        ) : (
          <div className="logo" style={{ background: '#ffffff26', width: 40, height: 40 }}>
            <Icon name="heart" size={22} />
          </div>
        )}
        <h1>
          {title}
          {subtitle && <span className="sub">{subtitle}</span>}
        </h1>
        {bellHref && (
          <button className="hb" aria-label="แจ้งเตือน" onClick={() => nav.root(bellHref)}>
            <Icon name="bell" />
            {role === 'owner' && failed > 0 && <span className="dot">{failed}</span>}
          </button>
        )}
      </header>
      <div className="body">
        <div className="whdr">
          {back && (
            <button className="wback" aria-label="ย้อนกลับ" onClick={back}>
              <Icon name="left" />
            </button>
          )}
          <div>
            <h1>{title}</h1>
            {subtitle && <div className="sub">{subtitle}</div>}
          </div>
        </div>
        <div className="page">{children}</div>
      </div>
    </>
  );
}
