import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { sfx } from '../../lib/sound';

type Variant = 'primary' | 'success' | 'danger' | 'neutral' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  silent?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'btn-3d bg-brand text-white border-brand-dark hover:bg-brand-400',
  success: 'btn-3d bg-success text-white border-success-dark hover:brightness-105',
  danger: 'btn-3d bg-danger text-white border-danger-dark hover:brightness-105',
  neutral: 'btn-3d bg-surface2 text-ink border-line hover:bg-line/60',
  outline:
    'inline-flex select-none items-center justify-center gap-2 rounded-2xl border-2 border-line bg-surface font-extrabold uppercase tracking-wide text-ink transition-colors hover:bg-surface2 active:scale-[0.98]',
  ghost:
    'inline-flex select-none items-center justify-center gap-2 rounded-2xl font-bold text-muted transition-colors hover:bg-surface2 hover:text-ink active:scale-[0.98]',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-12 px-6 text-sm',
  lg: 'h-14 px-8 text-base',
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', fullWidth, loading, silent, className, children, onClick, disabled, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      onClick={(e) => {
        if (!silent) sfx.tap();
        onClick?.(e);
      }}
      className={cn(VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...rest}
    >
      {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : children}
    </button>
  );
});
