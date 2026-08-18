// Shared panel shell. Renders the section chrome plus the loading and error
// states so no panel re-implements that boilerplate (kills the copy-paste that
// jscpd used to flag).

import type { ReactNode } from 'react';

interface PanelProps {
  title: ReactNode;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  loadingLabel?: string;
  children: ReactNode;
}

export default function Panel({ title, loading, error, onRetry, loadingLabel = 'Loading…', children }: PanelProps) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {loading ? (
        <div className="panel-loading">
          <div className="spinner" />
          <p>{loadingLabel}</p>
        </div>
      ) : error ? (
        <div className="panel-error">
          <p>⚠ {error}</p>
          <button onClick={onRetry}>Retry</button>
        </div>
      ) : (
        children
      )}
    </section>
  );
}
