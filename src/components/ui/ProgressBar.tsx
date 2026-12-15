export function ProgressBar({
  percent,
  className = '',
  fillId,
}: {
  percent: number;
  className?: string;
  fillId?: string;
}) {
  return (
    <div className={`pb ${className}`.trim()}>
      <i id={fillId} style={{ width: `${percent}%` }} />
    </div>
  );
}
