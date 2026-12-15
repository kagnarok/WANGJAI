'use client';

import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/ui/Art';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/store/demo-store';
import { failedDeliveryCount } from '@/store/selectors';
import { useAppNavigation, useCanGoBack } from './NavigationGuard';
import { usePathname } from 'next/navigation';
import { roleOfPath } from '@/config/navigation';

interface ScreenProps {
  title: string;
  subtitle?: string;
  /** Fallback target of the back button. The button only shows when the screen was opened from another screen. */
  backHref?: string;
  children: ReactNode;
}

/** Page chrome: gradient header (narrow), title row (wide) and the scrollable body. */
export function Screen({ title, subtitle, backHref, children }: ScreenProps) {
  const nav = useAppNavigation();
  const role = roleOfPath(usePathname());
  const failed = useDemoStore(failedDeliveryCount);
  const bellHref = role === 'owner' ? '/owner/notifications' : role === 'contact' ? '/contact/inbox' : null;
  const canGoBack = useCanGoBack();
  const back = backHref && canGoBack ? () => nav.back(backHref) : null;

  return (
    <>
      <header className="hdr">
        {back ? (
          <button className="hb" aria-label="ย้อนกลับ" onClick={back}>
            <Icon name="left" />
          </button>
        ) : (
          <BrandLogo />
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
          <div className="wt">
            <h1>{title}</h1>
            {subtitle && <div className="sub">{subtitle}</div>}
          </div>
          {bellHref && (
            <button className="hb" aria-label="แจ้งเตือน" onClick={() => nav.root(bellHref)}>
              <Icon name="bell" />
              {role === 'owner' && failed > 0 && <span className="dot">{failed}</span>}
            </button>
          )}
        </div>
        <div className="page">{children}</div>
      </div>
    </>
  );
}
