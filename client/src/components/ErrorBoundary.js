import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-section">
          <div className="error-container">
            <h2>Oops! Something went wrong</h2>
            <p>{this.state.error?.message}</p>
            <button onClick={this.resetError} className="btn btn-primary">
              Try Again
            </button>
            <a href="/" className="btn btn-ghost">
              Return Home
            </a>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
