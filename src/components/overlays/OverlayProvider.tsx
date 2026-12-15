'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useToastStore } from '@/store/toast-store';

export interface ConfirmOptions {
  title: string;
  body: ReactNode;
  confirmLabel: string;
  /** `red` styles the confirm button as destructive. */
  tone?: 'red';
  onConfirm: () => void;
}

interface SheetOptions {
  /** Allow closing by clicking the backdrop or pressing Escape. Default: true. */
  dismissible?: boolean;
}

interface OverlayApi {
  openSheet: (content: ReactNode, options?: SheetOptions) => void;
  closeSheet: () => void;
  confirm: (options: ConfirmOptions) => void;
}

const OverlayContext = createContext<OverlayApi | null>(null);
const SheetContext = createContext<{ sheet: SheetState | null; close: () => void }>({ sheet: null, close: () => {} });

export function useOverlay(): OverlayApi {
  const ctx = useContext(OverlayContext);
  if (!ctx) throw new Error('useOverlay must be used inside <OverlayProvider>');
  return ctx;
}

interface SheetState {
  content: ReactNode;
  dismissible: boolean;
}

/**
 * Owns the sheet/dialog state. Render `<OverlayHost />` inside the positioned app frame
 * so the backdrop and toasts cover the frame rather than the whole page.
 */
export function OverlayProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<SheetState | null>(null);

  const closeSheet = useCallback(() => setSheet(null), []);
  const openSheet = useCallback<OverlayApi['openSheet']>(
    (content, options) => setSheet({ content, dismissible: options?.dismissible ?? true }),
    [],
  );
  const confirm = useCallback<OverlayApi['confirm']>(
    (options) =>
      setSheet({
        dismissible: true,
        content: (
          <ConfirmSheet
            {...options}
            onConfirm={() => {
              setSheet(null);
              options.onConfirm();
            }}
            onCancel={() => setSheet(null)}
          />
        ),
      }),
    [],
  );

  const dismissible = sheet?.dismissible;
  useEffect(() => {
    if (!dismissible) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dismissible]);

  const api = useMemo(() => ({ openSheet, closeSheet, confirm }), [openSheet, closeSheet, confirm]);

  const sheetValue = useMemo(() => ({ sheet, close: closeSheet }), [sheet, closeSheet]);

  return (
    <OverlayContext.Provider value={api}>
      <SheetContext.Provider value={sheetValue}>{children}</SheetContext.Provider>
    </OverlayContext.Provider>
  );
}

/** Renders the active sheet and the toast stack. */
export function OverlayHost() {
  const { sheet, close } = useContext(SheetContext);
  return (
    <>
      {sheet && (
        <div className="ov" onClick={(e) => e.target === e.currentTarget && sheet.dismissible && close()}>
          <div className="sheet" role="dialog" aria-modal="true">
            {sheet.content}
          </div>
        </div>
      )}
      <ToastHost />
    </>
  );
}

function ConfirmSheet({
  title,
  body,
  confirmLabel,
  tone,
  onConfirm,
  onCancel,
}: ConfirmOptions & { onCancel: () => void }) {
  return (
    <>
      <h3>{title}</h3>
      <p className="sub">{body}</p>
      <div className="btns">
        <button className={`btn ${tone ?? ''} w`} onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button className="btn ol w" onClick={onCancel}>
          ยกเลิก
        </button>
      </div>
    </>
  );
}

function ToastHost() {
  const items = useToastStore((s) => s.items);
  return (
    <div className="toasts">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`.trim()}>
          <Icon name={t.kind === 'ok' ? 'check' : t.kind === 'bad' ? 'alert' : 'info'} size={18} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
