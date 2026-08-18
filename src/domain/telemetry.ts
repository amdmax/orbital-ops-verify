// Pure telemetry math: latest value, moving trend, downsampling, and sparkline
// geometry. No React, no DOM.

export type Trend = '↑' | '↓' | '→';

export function latest(points: number[]): number {
  return points[points.length - 1];
}

export function average(points: number[]): number {
  if (points.length === 0) return 0;
  return points.reduce((sum, p) => sum + p, 0) / points.length;
}

export function trend(points: number[], delta: number, lookback = 3): Trend {
  if (points.length <= lookback) return '→';
  const change = points[points.length - 1] - points[points.length - 1 - lookback];
  if (change > delta) return '↑';
  if (change < -delta) return '↓';
  return '→';
}

export function downsample(points: number[], maxPoints: number): number[] {
  if (points.length <= maxPoints) return points;
  const bucketSize = points.length / maxPoints;
  const result: number[] = [];
  for (let i = 0; i < maxPoints; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.floor((i + 1) * bucketSize);
    let sum = 0;
    let count = 0;
    for (let j = start; j < end && j < points.length; j++) {
      sum += points[j];
      count++;
    }
    result.push(count > 0 ? sum / count : points[start]);
  }
  return result;
}

export interface Sparkline {
  coords: string;
  min: number;
  max: number;
}

export function buildSparkline(points: number[], width: number, height: number): Sparkline {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);
  const coords = points
    .map((p, i) => {
      const x = (i * step).toFixed(1);
      const y = (height - ((p - min) / range) * (height - 8) - 4).toFixed(1);
      return `${x},${y}`;
    })
    .join(' ');
  return { coords, min, max };
}
