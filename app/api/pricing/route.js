import { NextResponse } from 'next/server';
import { savePricing } from '@/lib/store';
import { requirePermission } from '@/lib/auth';
import { readBody, badBody } from '@/lib/apiInput';
import { mergePricing } from '@/lib/pricing';
import { offerProblem } from '@/lib/offer';
import { getSitePricing } from '@/lib/siteData';

// The price page's content, edited from the admin's Prices tab. It's site
// content, so it sits behind the same permission as Site Content. The page
// itself reads the store directly and never calls this.
export async function GET() {
  const gate = await requirePermission('settings');
  if (gate.error) return gate.error;
  return NextResponse.json(await getSitePricing({ fresh: true }));
}

export async function PUT(request) {
  const gate = await requirePermission('settings');
  if (gate.error) return gate.error;
  const body = await readBody(request);
  if (!body) return badBody();
  const pricing = mergePricing(body);
  if (!pricing.plans.length || !pricing.terms.length) {
    return NextResponse.json({ error: 'At least one package and one term are needed' }, { status: 400 });
  }
  const problem = offerProblem(pricing.promo);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  await savePricing(pricing);
  return NextResponse.json(pricing);
}
