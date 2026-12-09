import { NextResponse } from 'next/server';
import { getSessionUser, hasPermission } from '@/lib/auth';

// Serves a Poster Prompt Lab page (built from prompt-lab/src) to someone
// signed in to the admin with the Content permission. The tool runs entirely
// in the browser: saved work stays in that browser, and the optional Gemini
// features use the person's own free key, sent straight to Google — the
// server only hands over the page.
export async function servePromptLab(request, html) {
  const user = await getSessionUser();
  if (!user) return NextResponse.redirect(new URL('/admin', request.url));
  if (!hasPermission(user, 'content')) {
    return new Response('You don’t have access to the Prompt Lab — ask the owner to turn on Content for your account.', {
      status: 403,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
