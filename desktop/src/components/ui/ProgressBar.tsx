import { cn } from '../../lib/cn';

interface Props {
  value: number; // 0..1
  className?: string;
  color?: string; // tailwind bg class or hex
  height?: number;
  showSheen?: boolean;
}

export function ProgressBar({ value, className, color = 'bg-success', height = 16, showSheen = true }: Props) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const isHex = color.startsWith('#');
  return (
    <div
      className={cn('relative w-full overflow-hidden rounded-full bg-line/70', className)}
      style={{ height }}
    >
      <div
        className={cn('relative h-full rounded-full transition-[width] duration-500 ease-out', !isHex && color)}
        style={{ width: `${pct}%`, ...(isHex ? { background: color } : {}) }}
      >
        {showSheen && pct > 6 && (
          <span className="absolute left-1.5 right-1.5 top-1 h-1/3 rounded-full bg-white/35" />
        )}
      </div>
    </div>
  );
}
