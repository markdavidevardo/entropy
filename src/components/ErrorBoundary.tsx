import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, fontFamily: 'Segoe UI, sans-serif', maxWidth: 640 }}>
        <h2 style={{ margin: '0 0 8px' }}>Something went wrong</h2>
        <p style={{ margin: '0 0 16px', opacity: 0.7 }}>Your data is safe. Restart the app, or reload to try again.</p>
        <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, opacity: 0.7 }}>{this.state.error.message}</pre>
        <button type="button" onClick={() => location.reload()} style={{ marginTop: 12, padding: '6px 14px' }}>Reload</button>
      </div>
    );
  }
}
