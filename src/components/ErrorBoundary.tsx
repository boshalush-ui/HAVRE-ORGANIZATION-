import React from 'react';
import { OFFICIAL_LOGO_URL } from '../lib/firebase';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FB] dark:bg-[#07162B] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-slate-800 p-8 text-center">
            <img
              src={OFFICIAL_LOGO_URL}
              alt="HAVRE – هەڤرێ"
              className="w-24 h-24 object-contain mx-auto mb-5 bg-white rounded-xl p-2"
            />
            <h1 className="text-xl font-bold text-[#0A264C] dark:text-white mb-2">HAVRE – هەڤرێ</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 break-words">
              Something went wrong while loading this view. Please reload the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] font-semibold text-sm hover:opacity-90 transition cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
