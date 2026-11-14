import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Changing this value resets the boundary (e.g. the current route). */
  resetKey?: string;
}

interface State {
  error: Error | null;
}

/** Keeps a rendering failure in one screen from blanking the whole app. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI error caught by boundary', error, info.componentStack);
  }

  componentDidUpdate(prev: Props): void {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    return (
      <div className="error-boundary" role="alert" style={{ padding: 24 }}>
        <h2>Something went wrong on this screen</h2>
        <p style={{ opacity: 0.8 }}>{this.state.error.message}</p>
        <p>Your data has not been changed. Go back, or try again.</p>
        <button type="button" onClick={() => this.setState({ error: null })}>Try again</button>{' '}
        <button type="button" onClick={() => { window.location.hash = '#/'; window.location.reload(); }}>Go to dashboard</button>
      </div>
    );
  }
}
