import { recordHit, isBot, cleanPath, cleanSource, analyticsMode } from '@/lib/analytics';

// Page views and clicks from the public site (components/site/SiteChrome.js
// sends them with navigator.sendBeacon). Always answers 204 and never
// reports a failure: analytics must never get in the way of the site.
// Skipped: bots, anyone signed in to the admin, and bursts from one address.

const SESSION_COOKIE = 'keda_session';
const LIMIT = { max: 40, windowMs: 60 * 1000 };
const hits = new Map();

function limited(ip) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT.max;
}

const done = (on) => new Response(null, { status: 204, headers: { 'x-kd-a': on ? '1' : '0', 'Cache-Control': 'no-store' } });

export async function POST(request) {
  const on = analyticsMode() !== 'off';
  try {
    const ua = request.headers.get('user-agent') || '';
    if (!on || isBot(ua) || request.cookies.get(SESSION_COOKIE)?.value) return done(on);

    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'local';
    if (limited(ip)) return done(on);

    const raw = await request.text();
    if (raw.length > 1000) return done(on);
    const body = JSON.parse(raw || '{}');

    const event = typeof body.e === 'string' && /^[a-z0-9:_-]{1,40}$/i.test(body.e) ? body.e : null;
    const path = cleanPath(body.p);
    if (!event && !path) return done(on);

    let city = request.headers.get('x-vercel-ip-city') || '';
    try { city = decodeURIComponent(city); } catch { city = ''; }

    await recordHit({
      event,
      path,
      landing: body.n === 1,
      source: cleanSource(body.r, request.headers.get('host')),
      country: request.headers.get('x-vercel-ip-country') || '',
      city,
      ua,
      ip,
    });
  } catch {
    // swallowed on purpose (see above)
  }
  return done(on);
}
