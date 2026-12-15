/**
 * Light/dark theme. The choice is stored in localStorage and applied as `data-theme` on <html>;
 * without a stored choice the app follows the OS setting (`color-scheme: light dark` in base.css).
 */
export type Theme = 'light' | 'dark';
export const THEME_STORAGE_KEY = 'wj-theme';
const EVENT = 'wj-theme-change';
const MEDIA = '(prefers-color-scheme: dark)';
/** Runs in <head> before first paint, so a stored theme never flashes. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
export function storedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}
/** Theme currently on screen: the stored choice, otherwise the OS preference. */
export function currentTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  return window.matchMedia(MEDIA).matches ? 'dark' : 'light';
}
export function setTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  window.dispatchEvent(new Event(EVENT));
}
export function subscribeTheme(onChange: () => void) {
  const media = window.matchMedia(MEDIA);
  media.addEventListener('change', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}
