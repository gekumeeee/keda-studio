import { NextResponse } from 'next/server';
import { saveSettings } from '@/lib/store';
import { DEFAULTS, mergeSettings, migrateSettings } from '@/lib/defaults';
import { getSiteSettings } from '@/lib/siteData';
import { requirePermission } from '@/lib/auth';
import { readBody, badBody } from '@/lib/apiInput';

function isLoc(v) {
  return v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'ar' in v);
}
function cleanLoc(v) {
  const s = v && typeof v === 'object' ? v : {};
  return { en: typeof s.en === 'string' ? s.en.trim() : '', ar: typeof s.ar === 'string' ? s.ar.trim() : '' };
}

export async function GET() {
  const gate = await requirePermission('settings');
  if (gate.error) return gate.error;
  return NextResponse.json(await getSiteSettings({ fresh: true }));
}

export async function PUT(request) {
  const gate = await requirePermission('settings');
  if (gate.error) return gate.error;
  const sent = await readBody(request);
  if (!sent) return badBody();
  // a form left open from before the wording changed can't bring the old back
  const body = migrateSettings(sent);
  const clean = {};

  for (const key of Object.keys(DEFAULTS)) {
    const def = DEFAULTS[key];
    const val = body[key];

    if (key === 'heroWords') {
      clean[key] = Array.isArray(val)
        ? val.map((w) => ({ text: cleanLoc(w?.text), color: typeof w?.color === 'string' ? w.color : 'var(--orange-soft)' }))
        : def;
    } else if (key === 'services') {
      clean[key] = Array.isArray(val)
        ? val.map((s) => ({
            title: cleanLoc(s?.title),
            desc: cleanLoc(s?.desc),
            stat: typeof s?.stat === 'string' ? s.stat.trim() : '',
            showStat: s?.showStat === true,
            image: typeof s?.image === 'string' ? s.image.trim() : '',
            tab: cleanLoc(s?.tab),
            statLabel: cleanLoc(s?.statLabel),
            points: cleanLoc(s?.points),
          }))
        : def;
    } else if (key === 'impact') {
      clean[key] = Array.isArray(val)
        ? val.map((it) => ({
            kind: typeof it?.kind === 'string' ? it.kind : 'custom',
            show: it?.show === true,
            value: typeof it?.value === 'string' ? it.value.trim() : '',
            color: typeof it?.color === 'string' ? it.color : 'var(--green)',
            label: cleanLoc(it?.label),
            sub: cleanLoc(it?.sub),
          }))
        : def;
    } else if (key === 'teachersWorks') {
      clean[key] = Array.isArray(val) ? val.filter((id) => typeof id === 'string' && id).slice(0, 3) : def;
    } else if (isLoc(def)) {
      clean[key] = cleanLoc(val);
    } else {
      clean[key] = typeof val === 'string' ? val.trim() : '';
    }
  }

  await saveSettings(clean);
  return NextResponse.json(mergeSettings(clean));
}
