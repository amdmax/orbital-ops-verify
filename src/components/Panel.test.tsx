import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Panel from './Panel';

describe('Panel', () => {
  it('shows the loading label and hides children while loading', () => {
    render(
      <Panel title="Crew" loading={true} error={null} onRetry={() => {}} loadingLabel="Loading crew…">
        <p>roster</p>
      </Panel>
    );
    expect(screen.getByText('Loading crew…')).toBeTruthy();
    expect(screen.queryByText('roster')).toBeNull();
  });

  it('renders the error and calls onRetry', () => {
    const onRetry = vi.fn();
    render(
      <Panel title="Crew" loading={false} error="uplink down" onRetry={onRetry}>
        <p>roster</p>
      </Panel>
    );
    expect(screen.getByText(/uplink down/)).toBeTruthy();
    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders children once loaded without error', () => {
    render(
      <Panel title="Crew" loading={false} error={null} onRetry={() => {}}>
        <p>roster</p>
      </Panel>
    );
    expect(screen.getByText('roster')).toBeTruthy();
  });
});
