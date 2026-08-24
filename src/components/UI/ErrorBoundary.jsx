// src/components/UI/ErrorBoundary.jsx
import React from 'react';
import { logErrorToDB } from '../../utils/ErrorLogger';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // Log crash details to database automatically!
    logErrorToDB({
      type: 'react_crash',
      message: error.message || 'React render crash',
      stack: error.stack || (errorInfo ? errorInfo.componentStack : ''),
      url: window.location.href
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-rose-50 border border-rose-100 p-8 rounded-[2.5rem] shadow-xl max-w-md w-full flex flex-col items-center gap-6">
            <div className="p-4 bg-rose-500 text-white rounded-full">
              <ShieldAlert className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-poppins text-slate-800">Something went wrong</h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                The application encountered an unexpected crash. Don't worry, the details have been logged for our super admin to fix!
              </p>
            </div>

            {this.state.error && (
              <div className="w-full bg-slate-950 p-4 rounded-2xl text-left border border-slate-800 overflow-x-auto">
                <code className="text-xs text-rose-400 font-mono block whitespace-pre-wrap">
                  {this.state.error.toString()}
                </code>
              </div>
            )}

            <button
              onClick={() => window.location.reload()}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-rose-600/30"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
