import { cn } from '../../lib/cn';

export function Spinner({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <span
      className={cn('inline-block animate-spin rounded-full border-[3px] border-line border-t-brand', className)}
      style={{ width: size, height: size }}
    />
  );
}

export function FullScreenLoader({ label }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-muted">
      <Spinner size={36} />
      {label && <p className="font-bold">{label}</p>}
    </div>
  );
}
