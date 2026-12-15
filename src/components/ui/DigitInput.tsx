'use client';

import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

interface DigitInputProps {
  value: string;
  onChange: (value: string) => void;
  /** `otp` shows digits, `pin` hides them. */
  variant?: 'otp' | 'pin';
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
  label?: string;
  onEnter?: () => void;
}

/** Row of single-digit boxes with auto-advance, backspace and paste support. */
export function DigitInput({
  value,
  onChange,
  variant = 'otp',
  length = 6,
  error,
  autoFocus,
  label,
  onEnter,
}: DigitInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const update = (next: string[]) => onChange(next.join(''));

  const handleInput = (i: number, raw: string) => {
    const d = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = d;
    update(next);
    if (d) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      const next = [...digits];
      next[i - 1] = '';
      update(next);
      refs.current[i - 1]?.focus();
      e.preventDefault();
    }
    if (e.key === 'Enter') onEnter?.();
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, length);
    if (!d) return;
    e.preventDefault();
    onChange(d);
    refs.current[Math.min(d.length, length - 1)]?.focus();
  };

  return (
    <div className={`${variant === 'pin' ? 'pinr' : 'otp'} ${error ? 'err' : ''}`.trim()}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type={variant === 'pin' ? 'password' : 'text'}
          inputMode="numeric"
          maxLength={1}
          value={d}
          autoFocus={autoFocus && i === 0}
          aria-label={label ?? (variant === 'pin' ? 'PIN' : 'ตัวเลข OTP')}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
}
