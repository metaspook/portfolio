import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  errorMessage: string | null;
}

/** Prevents runtime rendering errors from leaving users on a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { errorMessage: null };

  static getDerivedStateFromError(error: Error): State {
    return { errorMessage: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.errorMessage) return this.props.children;

    return (
      <div className="min-h-screen bg-[#090B10] text-[#F1F5F9] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#11151E] border border-[#1F2737] rounded-xl p-6 space-y-4">
          <h1 className="font-display text-xl font-semibold text-[#F8FAFC]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#94A3B8] font-mono break-words">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-xs font-semibold text-[#F8FAFC] bg-[#2563EB] hover:bg-[#3B82F6] rounded-lg transition-colors cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}
