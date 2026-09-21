import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StaticBuildEngine } from './StaticBuildEngine';

export class BuildEngineBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error('Build Engine failed', error, info);
  }

  render() {
    return this.state.failed ? <StaticBuildEngine /> : this.props.children;
  }
}
