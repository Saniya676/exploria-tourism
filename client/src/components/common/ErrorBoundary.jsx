import React from 'react';
import { Map, RefreshCw, AlertTriangle, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  handleRetry() {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isMap = this.props.variant === 'map';

    if (isMap) {
      return (
        <div
          role="alert"
          className="w-full rounded-[20px] border border-hairline bg-sand px-6 py-12 text-center flex flex-col items-center justify-center gap-3"
          style={{ minHeight: this.props.height || '260px' }}
        >
          <div className="w-12 h-12 rounded-2xl bg-sage text-pine flex items-center justify-center">
            <Map className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Map couldn&apos;t load — try refreshing
            </h3>
            <p className="text-xs text-stone-muted leading-relaxed">
              Check your connection or retry to reload the interactive map view.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className="mt-1 min-h-[44px] px-5 py-2.5 rounded-full bg-pine hover:bg-terracotta text-sand text-xs font-semibold transition inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="min-h-screen bg-sand text-ink flex items-center justify-center px-4 py-16"
      >
        <div className="max-w-md w-full bg-white border border-hairline rounded-[24px] p-8 text-center shadow-soft space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-terracotta-soft text-terracotta flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-2xl font-semibold text-ink">
              Something went wrong
            </h1>
            <p className="text-sm text-stone-muted leading-relaxed">
              This screen hit a temporary snag. You can retry loading it or return safely to the home page.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-pine hover:bg-pine-soft text-sand text-sm font-semibold transition inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
            <a
              href="/"
              className="min-h-[44px] px-5 py-2.5 rounded-full border border-hairline bg-sand hover:bg-sage text-pine text-sm font-semibold transition inline-flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Go Back Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
