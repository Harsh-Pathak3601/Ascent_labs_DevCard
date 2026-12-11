import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'signal' | 'outline' | 'ghost' | 'danger' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-carbon text-chalk border border-carbon hover:bg-signal hover:border-signal',
  signal: 'bg-signal text-chalk border border-signal hover:bg-carbon hover:border-carbon',
  outline: 'bg-transparent text-carbon border border-carbon hover:bg-carbon hover:text-chalk',
  ghost: 'bg-transparent text-carbon border border-transparent hover:border-concrete hover:bg-chalk',
  danger: 'bg-transparent text-signal border border-signal hover:bg-signal hover:text-chalk',
  inverse: 'bg-chalk text-carbon border border-chalk hover:bg-signal hover:border-signal hover:text-chalk',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-sm gap-2.5',
  icon: 'h-9 w-9 justify-center',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return cn(
    'inline-flex items-center justify-center font-display font-medium tracking-tight transition-colors duration-150',
    'disabled:pointer-events-none disabled:opacity-50 select-none whitespace-nowrap',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  );
}
