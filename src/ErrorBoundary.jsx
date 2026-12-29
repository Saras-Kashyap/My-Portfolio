import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Portfolio render error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0c0c10] text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full border-[6px] border-black bg-[#121216] p-8 shadow-[8px_8px_0px_#ff007f]">
            <h1 className="font-bungee text-2xl text-neon-yellow mb-3">
              SYSTEM GLITCH DETECTED
            </h1>
            <p className="font-mono text-sm text-gray-300 mb-4">
              Something went wrong while rendering the interface.
            </p>
            {this.state.errorMessage && (
              <pre className="bg-black border-2 border-neon-cyan/40 p-3 text-xs font-mono text-neon-cyan overflow-x-auto mb-6">
                {this.state.errorMessage}
              </pre>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="border-[3px] border-black bg-neon-yellow text-black font-bungee text-xs px-5 py-2.5 shadow-[3px_3px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none cursor-pointer"
            >
              REBOOT PAGE
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
