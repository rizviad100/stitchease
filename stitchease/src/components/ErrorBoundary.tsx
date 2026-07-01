import { Component, type ReactNode, type ErrorInfo } from 'react';
import { Scissors, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message ?? 'Unknown error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('StitchEase unhandled error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        className="flex-center"
        style={{
          minHeight: '100vh',
          flexDirection: 'column',
          gap: 20,
          padding: 32,
          textAlign: 'center',
          background: 'var(--color-secondary)',
        }}
      >
        <span
          className="flex-center"
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: 'var(--color-primary)',
            color: '#fff',
          }}
        >
          <Scissors size={24} />
        </span>

        <div>
          <h1 className="text-h2">Something went wrong</h1>
          <p className="text-body" style={{ marginTop: 8, maxWidth: 420 }}>
            An unexpected error occurred. This sometimes happens when the AI model is
            loading — refreshing the page usually fixes it.
          </p>
          {import.meta.env.DEV && (
            <pre
              style={{
                marginTop: 16,
                padding: 12,
                background: 'rgba(217,83,79,0.08)',
                borderRadius: 8,
                fontSize: '0.78rem',
                textAlign: 'left',
                maxWidth: 480,
                overflow: 'auto',
                color: 'var(--color-error)',
              }}
            >
              {this.state.message}
            </pre>
          )}
        </div>

        <button
          className="btn btn-primary"
          onClick={() => window.location.replace('/')}
        >
          <RefreshCw size={15} />
          Back to home
        </button>
      </div>
    );
  }
}
