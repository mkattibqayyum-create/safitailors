import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF0F1] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[20px] border border-[#DAC0C2] bg-white p-8 text-center">
            <h1 className="font-headline text-2xl text-[#4E051A] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#544244] mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#4E051A] text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#6B1D2F]"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
