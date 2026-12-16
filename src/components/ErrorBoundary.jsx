import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('ROUTEX error:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="container py-5" style={{ maxWidth: 560 }}>
          <div className="tt-error-box">
            <strong>Something went wrong.</strong>
            <div className="small mt-1">{this.state.error.message}</div>
            <button type="button" className="btn btn-sm btn-danger fw-bold mt-3" onClick={() => window.location.reload()}>Reload page</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
