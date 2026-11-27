import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Top-level React error boundary.
 * Keeps a render crash inside a module from taking down the whole app.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[BreatheAI] Unhandled render error:', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-[60vh] place-items-center px-6">
          <div className="card max-w-lg p-8 text-center">
            <p className="eyebrow mb-3">Unexpected error</p>
            <h1 className="text-xl font-semibold text-charcoal-900">Something interrupted this view</h1>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-500">
              The application caught an unexpected error while rendering. Your saved demo data is
              untouched — you can retry this view or return to the Command Center.
            </p>
            <p className="mt-4 rounded-2xl bg-charcoal-50 p-3 text-left font-mono text-xs text-charcoal-600">
              {this.state.error?.message ?? 'Unknown error'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={this.handleReset}>Retry view</Button>
              <Button variant="secondary" onClick={() => window.location.assign('/')}>
                Command Center
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
