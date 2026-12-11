import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

const ICONS = { success: CheckCircle2, error: AlertTriangle, info: Info } as const;

export interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const Icon = ICONS[toast.tone];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.18 }}
      role={toast.tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 border bg-carbon px-4 py-3 text-chalk shadow-hard-signal sm:w-96',
        toast.tone === 'error' ? 'border-signal' : 'border-carbon',
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', toast.tone === 'info' ? 'text-concrete' : 'text-signal')} />
      <div className="flex-1">
        <p className="font-display text-sm font-medium">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-xs text-concrete">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="text-concrete hover:text-signal"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.li>
  );
}
