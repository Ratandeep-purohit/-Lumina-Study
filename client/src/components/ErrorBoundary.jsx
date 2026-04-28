import { Component } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[StudyAI Error Boundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'oklch(10% 0.018 264)' }}>
          <div className="glass-card p-10 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-error/10 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} className="text-error" />
            </div>
            <h2 className="text-2xl font-black text-base-content mb-2">Something went wrong</h2>
            <p className="text-sm text-base-content/50 mb-2">An unexpected error occurred in the application.</p>
            {this.state.error?.message && (
              <code className="text-xs bg-base-200 text-error px-3 py-2 rounded-xl block mb-6 text-left overflow-x-auto">
                {this.state.error.message}
              </code>
            )}
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
              className="btn btn-gradient text-white gap-2"
            >
              <RefreshCw size={16} /> Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
