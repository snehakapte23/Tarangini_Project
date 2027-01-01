import { Component } from 'react';
import Dashboard from './components/Dashboard.jsx';
import { useFilings } from './hooks/useFilings.js';

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <p className="state">The dashboard could not be displayed. Check the data file and reload.</p>
      : this.props.children;
  }
}

export default function App() {
  const { data, error, retry } = useFilings();
  if (error) return <div className="state" role="alert"><p>{error}</p><button onClick={retry}>Try again</button></div>;
  if (!data) return <p className="state">Loading filings…</p>;
  return <ErrorBoundary><Dashboard data={data} /></ErrorBoundary>;
}
