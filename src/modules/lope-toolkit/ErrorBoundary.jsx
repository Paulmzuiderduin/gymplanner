import React from 'react';

/**
 * Error Boundary — vangt rendering errors en toont een leesbare melding
 * in plaats van een blanco pagina.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error('ErrorBoundarycaught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-lg">
            <h1 className="text-lg font-bold text-rose-700">Er is een fout opgetreden</h1>
            <p className="mt-2 text-sm text-slate-600">
              De applicatie kon niet worden weergegeven. Probeer de pagina te verversen.
            </p>
            {this.state.error && (
              <details className="mt-4">
                <summary className="cursor-pointer text-xs font-semibold text-slate-500">
                  Technische details
                </summary>
                <pre className="mt-2 overflow-auto rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
                  {this.state.error.toString()}
                  {'\n\n'}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Pagina verversen
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
