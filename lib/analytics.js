import { createHash } from 'node:crypto';
import { PUBLIC_ROUTES } from './site';

// Site analytics, kept in Upstash Redis (free tier, connected from the
// Vercel project's Storage tab). Nothing personal is stored: no cookies,
// no IP addresses. A visitor is counted as unique by adding a one-way hash
// of their IP + browser to a HyperLogLog, which only keeps an estimate of
// how many distinct values it has seen and can't give any of them back.
//
// One Redis hash per day (Cairo time) holds every counter for that day:
//   v            visits (a visit = the first page of a browser tab session)
//   pv           page views
//   h:HH         visits per hour
//   c:EG         visits per country     ci:Cairo|EG  per city
//   d:mobile     per device type        b:Chrome     per browser
//   o:Android    per OS                 r:host       per source ("" = direct)
//   p:/price     page views per page    e:name       clicks (WhatsApp, booking…)
// plus a HyperLogLog per day of visitor hashes for the unique count.
// A visit costs ~11 Redis commands, a further page ~2, so the free plan's
// 500k commands a month cover roughly 40k visits.

const TZ = 'Africa/Cairo';
const PREFIX = 'kd:a:';

// The Vercel integration names its variables KV_REST_API_* (or with a
// custom prefix); a database connected by hand uses UPSTASH_REDIS_REST_*.
function creds() {
  const env = process.env;
  const find = (suffix) => Object.keys(env).find((k) => k.endsWith(suffix) && env[k]);
  const urlKey = find('KV_REST_API_URL') || find('UPSTASH_REDIS_REST_URL');
  if (!urlKey) return null;
  const token = env[urlKey.replace(/URL$/, 'TOKEN')];
  return token ? { url: env[urlKey].replace(/\/$/, ''), token } : null;
}

// Without a database outside production (local dev), counters live in memory
// so the tab can still be tried out; in production analytics is just off.
const mem = globalThis.__kdAnalyticsMem || (globalThis.__kdAnalyticsMem = new Map());
function memExec(cmd) {
  const [op, key, ...args] = cmd;
  const op_ = op.toUpperCase();
  if (op_ === 'HINCRBY') {
    const h = mem.get(key) || {};
    h[args[0]] = String(Number(h[args[0]] || 0) + Number(args[1]));
    mem.set(key, h);
    return Number(h[args[0]]);
  }
  if (op_ === 'PFADD') {
    const s = mem.get(key) || new Set();
    args.forEach((a) => s.add(a));
    mem.set(key, s);
    return 1;
  }
  if (op_ === 'PFCOUNT') {
    const all = new Set();
    [key, ...args].forEach((k) => (mem.get(k) || new Set()).forEach((x) => all.add(x)));
    return all.size;
  }
  if (op_ === 'HGETALL') {
    return Object.entries(mem.get(key) || {}).flat();
  }
  return null;
}

export function analyticsMode() {
  if (creds()) return 'redis';
  return process.env.NODE_ENV === 'production' ? 'off' : 'memory';
}

// Runs several commands in one request; returns their results in order.
async function pipeline(cmds) {
  if (!cmds.length) return [];
  const c = creds();
  if (!c) {
    if (process.env.NODE_ENV === 'production') return null;
    return cmds.map(memExec);
  }
  const res = await fetch(`${c.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`analytics store ${res.status}`);
  const out = await res.json();
  return out.map((r) => (r && 'result' in r ? r.result : null));
}

// ---- dates (Cairo) ----
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const hourFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' });
export const dayKey = (d = new Date()) => dayFmt.format(d);
const hourOf = (d = new Date()) => hourFmt.format(d).padStart(2, '0');

// The last `n` Cairo days, oldest first, ending today.
export function lastDays(n) {
  const out = [];
  const now = Date.now();
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(new Date(now - i * 86400000)));
  return [...new Set(out)];
}

// ---- reading the request ----
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|headless|lighthouse|pingdom|monitor|curl|wget|python|java\/|go-http|axios|node-fetch|vercel|scan/i;
export const isBot = (ua) => !ua || BOT.test(ua);

export function parseUA(ua = '') {
  const device = /iPad|Tablet|(Android(?!.*Mobile))/i.test(ua) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop';
  const os = /Android/i.test(ua) ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
    : /Windows/i.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/i.test(ua) ? 'macOS'
    : /CrOS/i.test(ua) ? 'ChromeOS'
    : /Linux/i.test(ua) ? 'Linux' : 'Other';
  const browser = /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? 'Facebook'
    : /Instagram/i.test(ua) ? 'Instagram'
    : /musical_ly|TikTok|BytedanceWebview/i.test(ua) ? 'TikTok'
    : /WhatsApp/i.test(ua) ? 'WhatsApp'
    : /SamsungBrowser/i.test(ua) ? 'Samsung Internet'
    : /Edg\//i.test(ua) ? 'Edge'
    : /OPR\/|Opera/i.test(ua) ? 'Opera'
    : /Firefox|FxiOS/i.test(ua) ? 'Firefox'
    : /Chrome|CriOS/i.test(ua) ? 'Chrome'
    : /Safari/i.test(ua) ? 'Safari' : 'Other';
  return { device, os, browser };
}

// Field values go into hash keys, so they're cut down to a safe shape.
const clean = (s, max = 60) => String(s || '').replace(/[^\p{L}\p{N} ._\-/|]/gu, '').trim().slice(0, max);

// Only the site's real pages get their own counter; anything else (a 404,
// a made-up URL) is counted together as "/other", so nobody can fill the
// store with junk paths.
// Both languages count as the same page (/ar/price and /en/price → /price).
const PAGES = new Set(PUBLIC_ROUTES.map((r) => r || '/'));
export function cleanPath(p) {
  const raw = String(p || '').split(/[?#]/)[0].toLowerCase();
  if (!/^\/[a-z0-9\-_/]{0,80}$/.test(raw)) return null;
  const path = raw.replace(/^\/(ar|en)(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  return PAGES.has(path) ? path : '/other';
}

export function cleanSource(ref, ownHost) {
  try {
    if (!ref) return '';
    const host = new URL(ref).hostname.replace(/^www\./, '').toLowerCase();
    if (!host || host === ownHost?.replace(/^www\./, '')) return '';
    return clean(host, 60);
  } catch {
    return '';
  }
}

// ---- writing ----
export async function recordHit({ path, landing, source, country, city, ua, ip, event }) {
  const day = dayKey();
  const key = PREFIX + day;
  const cmds = [];
  if (event) {
    cmds.push(['HINCRBY', key, `e:${String(event).replace(/[^a-z0-9:_-]/gi, '').slice(0, 40)}`, 1]);
  } else {
    cmds.push(['HINCRBY', key, 'pv', 1], ['HINCRBY', key, `p:${path}`, 1]);
    if (landing) {
      const { device, os, browser } = parseUA(ua);
      const cc = /^[A-Z]{2}$/.test(country || '') ? country : 'XX';
      const visitor = createHash('sha256').update(`kd|${ip}|${ua}`).digest('base64url').slice(0, 22);
      cmds.push(
        ['PFADD', `${PREFIX}u:${day}`, visitor],
        ['HINCRBY', key, 'v', 1],
        ['HINCRBY', key, `h:${hourOf()}`, 1],
        ['HINCRBY', key, `c:${cc}`, 1],
        ['HINCRBY', key, `d:${device}`, 1],
        ['HINCRBY', key, `b:${browser}`, 1],
        ['HINCRBY', key, `o:${os}`, 1],
        ['HINCRBY', key, `r:${source || ''}`, 1],
      );
      const town = clean(city, 40);
      if (town) cmds.push(['HINCRBY', key, `ci:${town}|${cc}`, 1]);
    }
  }
  await pipeline(cmds);
}

// ---- reading ----
const toObj = (arr) => {
  if (!arr) return {};
  if (!Array.isArray(arr)) return arr;
  const o = {};
  for (let i = 0; i < arr.length; i += 2) o[arr[i]] = Number(arr[i + 1]) || 0;
  return o;
};

// Everything the admin tab shows for the last `n` days (1 = today).
export async function readStats(n) {
  const days = lastDays(n);
  const today = days[days.length - 1];
  const res = await pipeline([
    ...days.map((d) => ['HGETALL', PREFIX + d]),
    ['PFCOUNT', ...days.map((d) => `${PREFIX}u:${d}`)],
  ]);
  if (!res) return null;
  const hashes = res.slice(0, days.length).map(toObj);
  const unique = Number(res[days.length]) || 0;

  const totals = {};
  const series = days.map((d, i) => {
    const h = hashes[i];
    for (const [k, val] of Object.entries(h)) totals[k] = (totals[k] || 0) + val;
    return { day: d, visits: h.v || 0, views: h.pv || 0 };
  });

  const group = (prefix) =>
    Object.entries(totals)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k, count]) => ({ key: k.slice(prefix.length), count }))
      .sort((a, b) => b.count - a.count);

  const todayHash = hashes[hashes.length - 1] || {};
  const hours = Array.from({ length: 24 }, (_, h) => totals[`h:${String(h).padStart(2, '0')}`] || 0);

  return {
    range: n,
    today,
    visits: totals.v || 0,
    views: totals.pv || 0,
    unique,
    todayVisits: days.length && today === dayKey() ? todayHash.v || 0 : 0,
    series,
    hours,
    countries: group('c:'),
    cities: group('ci:'),
    devices: group('d:'),
    browsers: group('b:'),
    os: group('o:'),
    sources: group('r:'),
    pages: group('p:'),
    events: group('e:'),
  };
}
