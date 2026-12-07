import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { readStats, analyticsMode } from '@/lib/analytics';

// The admin's Analytics tab. Behind the Reports permission.
const RANGES = { 1: 1, 7: 7, 30: 30, 365: 365 };

export async function GET(request) {
  const gate = await requirePermission('reports');
  if (gate.error) return gate.error;
  const mode = analyticsMode();
  if (mode === 'off') return NextResponse.json({ mode });
  const n = RANGES[new URL(request.url).searchParams.get('range')] || 30;
  try {
    const stats = await readStats(n);
    return NextResponse.json({ mode, ...stats }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ mode, error: 'The analytics store didn’t answer — try again in a minute.' }, { status: 502 });
  }
}
