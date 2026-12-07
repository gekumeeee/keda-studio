import { NextResponse } from 'next/server';
import { getWebsites, saveWebsites } from '@/lib/store';
import { requirePermission } from '@/lib/auth';
import { readBody, badBody } from '@/lib/apiInput';
import { mergeWebsites } from '@/lib/websites';

// The /web page's content, edited from the admin's Websites tab. It's work
// shown on the site, so it sits behind the Projects permission. The page
// itself reads the store directly and never calls this.
export async function GET() {
  const gate = await requirePermission('projects');
  if (gate.error) return gate.error;
  return NextResponse.json(mergeWebsites(await getWebsites({ fresh: true })));
}

export async function PUT(request) {
  const gate = await requirePermission('projects');
  if (gate.error) return gate.error;
  const body = await readBody(request);
  if (!body) return badBody();
  const data = mergeWebsites(body);
  await saveWebsites(data);
  return NextResponse.json(data);
}
