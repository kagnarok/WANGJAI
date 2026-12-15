interface ToggleProps {
  on: boolean;
  label: string;
  onChange: () => void;
}

/** Accessible on/off switch. */
export function Toggle({ on, label, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className={`tg ${on ? 'on' : ''}`}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
    />
  );
}
