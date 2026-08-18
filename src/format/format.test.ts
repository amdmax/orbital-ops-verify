import { describe, it, expect } from 'vitest';
import { formatTimestamp, formatClock, severityColor } from './index';

describe('formatTimestamp', () => {
  it('renders a UTC month/day/time label', () => {
    expect(formatTimestamp('2036-07-11T07:42:00Z')).toBe('Jul 11, 07:42 UTC');
  });

  it('zero-pads hours and minutes', () => {
    expect(formatTimestamp('2036-01-05T03:07:00Z')).toBe('Jan 5, 03:07 UTC');
  });
});

describe('formatClock', () => {
  it('renders HH:MM:SS in UTC', () => {
    expect(formatClock('2036-07-11T09:00:00Z')).toBe('09:00:00');
  });
});

describe('severityColor', () => {
  it('maps known severities and falls back for anything else', () => {
    expect(severityColor('critical')).toBe('#ff4d4d');
    expect(severityColor('warning')).toBe('#ffb020');
    expect(severityColor('info')).toBe('#4da3ff');
    expect(severityColor('unknown')).toBe('#8892a6');
  });
});
