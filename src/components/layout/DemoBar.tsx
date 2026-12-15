'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { useOverlay } from '@/components/overlays/OverlayProvider';
import { ROLE_TABS, initialPaths, roleOfPath } from '@/config/navigation';
import { useDemoStore } from '@/store/demo-store';
import { toast } from '@/store/toast-store';
import type { Role, ViewMode } from '@/types/domain';
import { VIEW_STORAGE_KEY } from './DemoFrame';
import { useAppNavigation } from './NavigationGuard';
import { ThemeToggle } from './ThemeToggle';

const VIEWS: { view: ViewMode; label: string }[] = [
  { view: 'web', label: 'เว็บ' },
  { view: 'mob', label: 'มือถือ' },
];

/** Demo-only controls: switch role, switch web/mobile frame, light/dark theme, reset data. */
export function DemoBar() {
  const router = useRouter();
  const nav = useAppNavigation();
  const { closeSheet } = useOverlay();
  const pathname = usePathname();
  const role: Role = roleOfPath(pathname) ?? 'owner';

  const { view, lastPath, contacts, actAs, setView, setActAs, resetDemo } = useDemoStore();

  const switchRole = (next: Role) => {
    closeSheet();
    nav.reset(lastPath[next]);
  };

  const changeView = (next: ViewMode) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
  };

  const reset = () => {
    closeSheet();
    resetDemo();
    nav.reset(initialPaths[role]);
    toast('รีเซ็ตข้อมูลเดโมแล้ว');
  };

  return (
    <div className="bar">
      <div className="bn">
        <Icon name="heart" size={22} stroke="#a98bff" strokeWidth={2.2} />
        <span className="bt">
          WANGJAI <small>Web Demo · ข้อมูลสมมติ</small>
        </span>
      </div>
      <div className="seg">
        {ROLE_TABS.map((r) => (
          <button key={r.role} className={role === r.role ? 'on' : ''} onClick={() => switchRole(r.role)}>
            {r.label}
          </button>
        ))}
      </div>
      {role === 'contact' && (
        <select
          aria-label="เข้าใช้ในฐานะผู้รับรู้"
          value={actAs}
          onChange={(e) => {
            setActAs(e.target.value);
            router.push('/contact');
          }}
        >
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              ในฐานะ: {c.name}
              {c.status === 'revoked' ? ' (เพิกถอน)' : ''}
            </option>
          ))}
        </select>
      )}
      <div className="sp" />
      <div className="seg vw">
        {VIEWS.map((v) => (
          <button key={v.view} className={view === v.view ? 'on' : ''} onClick={() => changeView(v.view)}>
            {v.label}
          </button>
        ))}
      </div>
      <ThemeToggle />
      <button className="rst" onClick={reset}>
        รีเซ็ตเดโม
      </button>
    </div>
  );
}
