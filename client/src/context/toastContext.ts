import { createContext } from 'react';
import type { ToastMessage } from '@/components/ui/Toast';

export interface ToastContextValue {
  notify: (toast: Omit<ToastMessage, 'id'>) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
