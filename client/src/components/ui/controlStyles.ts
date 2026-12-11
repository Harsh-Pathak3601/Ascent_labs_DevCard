import { cn } from '@/utils/cn';

export function controlStyles(invalid: boolean, className?: string): string {
  return cn(
    'h-10 w-full border bg-chalk px-3 text-sm text-carbon placeholder:text-ash/70 transition-colors',
    'focus:outline-none focus:border-carbon focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:opacity-60',
    invalid ? 'border-signal' : 'border-concrete hover:border-ash',
    className,
  );
}
