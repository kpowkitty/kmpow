import { Component } from 'react';

// If the drawn galaxy fails (no WebGL2, a shader that won't compile, any other error), show `fallback` instead.
// Fast Refresh retries a failed boundary after an edit, so fixing a shader recovers without a reload.
export default class FallbackBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('galaxy:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
