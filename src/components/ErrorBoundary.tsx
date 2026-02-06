import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
    children?: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <div className="error-boundary-fallback">
                    <h2>Something went wrong.</h2>
                    <p>We apologize for the inconvenience. Please try reloading the page.</p>
                    <details style={{ whiteSpace: 'pre-wrap', marginTop: '10px', color: '#666' }}>
                        <summary>Error Details</summary>
                        {this.state.error && this.state.error.toString()}
                    </details>
                    <button
                        onClick={() => window.location.reload()}
                        style={{ marginTop: '15px', padding: '8px 16px', cursor: 'pointer' }}
                    >
                        Reload Page
                    </button>
                    <style>{`
                .error-boundary-fallback {
                    padding: 40px;
                    border: 1px solid #ffcccb;
                    background: #fff5f5;
                    border-radius: 8px;
                    margin: 40px auto;
                    max-width: 600px;
                    font-family: sans-serif;
                    text-align: center;
                }
            `}</style>
                </div>
            );
        }

        return this.props.children;
    }
}
