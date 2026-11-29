import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getErrorMessage } from '../utils/errorHandling';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: getErrorMessage(
        error,
        'Something went wrong while loading the page.',
      ),
    };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Unhandled application error:', error, errorInfo.componentStack);
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-slate-900"
        >
          <h1 className="text-lg font-semibold text-rose-950">
            Unable to display this view
          </h1>
          <p className="mt-2 text-sm text-rose-900">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 inline-flex items-center rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
