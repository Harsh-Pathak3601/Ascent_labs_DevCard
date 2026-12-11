import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected rendering error occurred.' };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info.componentStack);
    }
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div role="alert" className="tex-grid flex min-h-[50vh] items-center justify-center bg-paper p-6">
          <div className="max-w-md border border-signal bg-chalk p-6 shadow-hard-signal">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center bg-signal text-chalk">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <p className="label text-signal">Runtime Error</p>
                <h2 className="text-lg font-bold">Something went wrong</h2>
              </div>
            </div>
            <p className="mt-3 font-mono text-xs text-ash">{this.state.message}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => this.setState({ hasError: false, message: '' })}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Try again
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
