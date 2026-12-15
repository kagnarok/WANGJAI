'use client';
import { useLayoutEffect, useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui/Icon';
import { currentTheme, setTheme, storedTheme, subscribeTheme, type Theme } from '@/lib/theme';
/** Light/dark switch in the demo bar. */
export function ThemeToggle() {
  // Server and hydration render as light; the real theme is read right after hydration.
  const theme = useSyncExternalStore<Theme>(subscribeTheme, currentTheme, () => 'light');
  // React Strict Mode in development resets <html> attributes on remount; re-apply the stored choice.
  useLayoutEffect(() => {
    const t = storedTheme();
    if (t) document.documentElement.setAttribute('data-theme', t);
  }, []);
  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  const label = next === 'dark' ? 'เปลี่ยนเป็นโหมดมืด' : 'เปลี่ยนเป็นโหมดสว่าง';
  return (
    <button className="thm" onClick={() => setTheme(next)} aria-label={label} title={label}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
    </button>
  );
}
