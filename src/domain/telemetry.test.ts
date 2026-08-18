import { describe, it, expect } from 'vitest';
import { latest, average, trend, downsample, buildSparkline } from './telemetry';

describe('latest / average', () => {
  it('returns the last point', () => {
    expect(latest([1, 2, 3])).toBe(3);
  });

  it('averages, and returns 0 for an empty series', () => {
    expect(average([2, 4, 6])).toBe(4);
    expect(average([])).toBe(0);
  });
});

describe('trend', () => {
  it('reports rising, falling, and flat against the delta over the lookback', () => {
    expect(trend([1, 1, 1, 2], 0.5)).toBe('↑');
    expect(trend([2, 1, 1, 1], 0.5)).toBe('↓');
    expect(trend([1, 1, 1, 1.2], 0.5)).toBe('→');
  });

  it('is flat when there are not enough points to look back', () => {
    expect(trend([1, 2, 3], 0.1)).toBe('→');
  });
});

describe('downsample', () => {
  it('returns the input unchanged when already small enough', () => {
    expect(downsample([1, 2, 3], 5)).toEqual([1, 2, 3]);
  });

  it('reduces to the requested bucket count by averaging', () => {
    const out = downsample([0, 2, 4, 6], 2);
    expect(out).toHaveLength(2);
    expect(out).toEqual([1, 5]);
  });
});

describe('buildSparkline', () => {
  it('maps points into a coordinate string with min/max', () => {
    const spark = buildSparkline([0, 10], 100, 80);
    expect(spark.min).toBe(0);
    expect(spark.max).toBe(10);
    expect(spark.coords.split(' ')).toHaveLength(2);
  });

  it('does not divide by zero for a flat series', () => {
    const spark = buildSparkline([5, 5, 5], 100, 80);
    expect(spark.coords).not.toContain('NaN');
  });
});
