import React from 'react';

// Without this, an error while rendering leaves a blank page.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="bm">
        <main className="crash card" role="alert">
          <h1>Something went wrong</h1>
          <p>Reloading the page usually fixes it. Your saved games and statistics are kept.</p>
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>Reload</button>
        </main>
      </div>
    );
  }
}

export default ErrorBoundary;
