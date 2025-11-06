import { NextRequest, NextResponse } from 'next/server';

function linearRegressionPredict(points: { date: string; weightKg: number }[], futureDays: number): number | null {
  if (points.length < 2) return null;
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const x: number[] = [];
  const y: number[] = [];
  const t0 = new Date(sorted[0].date).getTime();
  for (const w of sorted) {
    x.push((new Date(w.date).getTime() - t0) / (1000 * 3600 * 24));
    y.push(w.weightKg);
  }
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((s, xi, i) => s + xi * y[i], 0);
  const sumX2 = x.reduce((s, xi) => s + xi * xi, 0);
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return null;
  const a = (n * sumXY - sumX * sumY) / denom; // slope (kg/day)
  const b = (sumY - a * sumX) / n; // intercept
  const xf = x[x.length - 1] + futureDays;
  return a * xf + b;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { weights, futureDays } = body || {};
  if (!Array.isArray(weights) || typeof futureDays !== 'number') {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
  const pred = linearRegressionPredict(weights, futureDays);
  return NextResponse.json({ prediction: pred });
}
