// The web work shown on /web: sites and platforms KEDA built, each with a
// link a visitor can open. Edited from the admin's Websites tab, stored in
// the 'websites' bucket as { intro, items }.

export const KINDS = {
  website: { en: 'Website', ar: 'موقع' },
  platform: { en: 'Platform', ar: 'منصة' },
  store: { en: 'Online store', ar: 'متجر' },
  landing: { en: 'Landing page', ar: 'صفحة هبوط' },
  app: { en: 'Web app', ar: 'تطبيق ويب' },
};

export const DEFAULT_WEBSITES = {
  intro: {
    eyebrow: { en: 'Web design & development', ar: 'تصميم وبرمجة مواقع' },
    heading: { en: 'Sites we shipped', ar: 'مواقع ومنصات عملناها' },
    sub: {
      en: 'Websites, stores and platforms built by KEDA — designed with the brand, coded to be fast. Open any of them live.',
      ar: 'مواقع ومتاجر ومنصات صممناها وبرمجناها بنفس روح البراند — وسريعة. افتح أي واحد وشوفه لايف.',
    },
    cta: { en: 'Want a site like these? Let’s build it.', ar: 'عايز موقع زي دول؟ يلا نبنيه.' },
  },
  items: [],
};

const text = (v, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bi = (v, fb = { en: '', ar: '' }, max = 400) => ({ en: text(v?.en, max) || (v ? '' : fb.en), ar: text(v?.ar, max) || (v ? '' : fb.ar) });

export function cleanUrl(u) {
  const s = text(u, 300);
  if (!s) return '';
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    const url = new URL(withProto);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

export function hostOf(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function cleanImage(u) {
  const s = text(u, 500);
  return /^(https:\/\/|\/)/.test(s) ? s : '';
}

export function mergeWebsites(saved) {
  const d = DEFAULT_WEBSITES;
  const intro = saved?.intro || {};
  const items = Array.isArray(saved?.items) ? saved.items : [];
  return {
    intro: {
      eyebrow: bi(intro.eyebrow, d.intro.eyebrow, 80),
      heading: bi(intro.heading, d.intro.heading, 120),
      sub: bi(intro.sub, d.intro.sub, 400),
      cta: bi(intro.cta, d.intro.cta, 160),
    },
    items: items.slice(0, 60).map((it, i) => ({
      id: text(it?.id, 40).replace(/[^a-z0-9-]/gi, '') || `site-${Date.now().toString(36)}-${i}`,
      name: bi(it?.name, { en: '', ar: '' }, 80),
      client: text(it?.client, 80),
      url: cleanUrl(it?.url),
      image: cleanImage(it?.image),
      kind: KINDS[it?.kind] ? it.kind : 'website',
      stack: (Array.isArray(it?.stack) ? it.stack : String(it?.stack || '').split(','))
        .map((s) => text(s, 24)).filter(Boolean).slice(0, 8),
      year: text(String(it?.year ?? ''), 4).replace(/\D/g, ''),
      desc: bi(it?.desc, { en: '', ar: '' }, 300),
      live: it?.live !== false,
    })),
  };
}
