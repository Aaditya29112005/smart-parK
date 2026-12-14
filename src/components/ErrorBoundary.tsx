import React from 'react';
import { AlertTriangle, RefreshCw, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Top-level error boundary ensuring runtime exceptions degrade gracefully
 * with instant recovery controls instead of a blank white screen.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Unhandled application error:', error, info);
  }

  private handleReload = () => {
    window.location.href = '/';
  };

  private handleResetLocalState = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // Ignore storage access errors
    }
    window.location.href = '/';
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-7 rounded-2xl border-border shadow-lg space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-destructive/15 text-destructive flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-foreground">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">
              Smart Park encountered an unexpected error while rendering this view.
            </p>
            {this.state.error?.message && (
              <p className="text-xs font-mono bg-muted/60 text-muted-foreground p-2.5 rounded-lg mt-2 break-words">
                {this.state.error.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button variant="outline" onClick={this.handleResetLocalState} className="gap-1.5">
              <RotateCcw className="w-4 h-4" />
              Reset State
            </Button>
            <Button onClick={this.handleReload} className="gap-1.5">
              <RefreshCw className="w-4 h-4" />
              Reload App
            </Button>
          </div>
        </Card>
      </div>
    );
  }
}
