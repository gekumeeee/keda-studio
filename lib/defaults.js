// Central bilingual content model for the landing page.
// Language-neutral fields (siteName, email, social URLs, colors) are plain
// values. Localized text fields are { en, ar } objects. Arrays (heroWords,
// services) hold objects whose text sub-fields are { en, ar }.

import { pick } from './i18n';

export { pick };

// Palette offered for the rotating hero word — the one place colour is
// allowed to touch type. Everything else on the site keeps colour to flat
// fills.
export const WORD_COLORS = [
  { label: 'Acid', value: 'var(--acid)' },
  { label: 'Magenta', value: 'var(--magenta)' },
  { label: 'Aqua', value: 'var(--aqua)' },
  { label: 'Tangerine', value: 'var(--tangerine)' },
  { label: 'Violet', value: 'var(--violet)' },
  { label: 'Cobalt', value: 'var(--cobalt)' },
  { label: 'Paper', value: 'var(--paper)' },
];

// Colours saved before the palette change point at token names that now all
// resolve to --paper inside .site, which would silently render every hero
// word white. Map them onto their nearest new accent instead.
const LEGACY_WORD_COLORS = {
  'var(--orange-soft)': 'var(--acid)',
  'var(--orange)': 'var(--tangerine)',
  'var(--green)': 'var(--aqua)',
  'var(--blue)': 'var(--cobalt)',
  'var(--gold)': 'var(--magenta)',
  'var(--text)': 'var(--paper)',
};
export function resolveWordColor(value) {
  if (typeof value !== 'string' || !value) return 'var(--acid)';
  return LEGACY_WORD_COLORS[value] || value;
}

const L = (en, ar) => ({ en, ar });

export const DEFAULTS = {
  // Which round of the site's wording a saved copy belongs to; see
  // migrateSettings below.
  contentVersion: '2',

  // ---- language-neutral ----
  siteName: 'Keda Agency',
  contactEmail: '',
  // empty = still the number saved with the prices (lib/siteData.js)
  whatsapp: '',
  waMessage: L('Hi KEDA, I saw your website and I’d like to know more.', 'اهلا KEDA، شفت الموقع وعايز اعرف تفاصيل اكتر.'),
  facebookUrl: '',
  behanceUrl: '',
  instagramUrl: '',
  xUrl: '',

  // ---- hero ----
  heroEyebrow: L('Brand & Creative Agency — Cairo, Egypt', 'وكالة علامات وإبداع — القاهرة، مصر'),
  heroHeading: L('', ''), // optional fixed headline; overrides the animation when filled
  heroLine1: L('Brands that feel', 'براندات تحسها'),
  heroLine3: L('', 'كده.'),
  // Defaults stick to the four brightest accents — the hero sits on --ink, and
  // these clear it comfortably at display size. Cobalt and violet are darker;
  // they're still offered in the admin picker, just not defaulted to.
  heroWords: [
    { text: L('exactly right.', 'مظبوطة'), color: 'var(--tangerine)' },
    { text: L('distinct.', 'مميزة'), color: 'var(--acid)' },
    { text: L('great.', 'جامدة'), color: 'var(--magenta)' },
    { text: L('relaxed.', 'رايقة'), color: 'var(--aqua)' },
  ],
  heroPara: L(
    'Branding, social media and websites for teachers and brands in Egypt.',
    'هوية وسوشيال ميديا ومواقع للمدرسين والبراندات في مصر.'
  ),
  heroCtaLabel: L('Chat on WhatsApp', 'كلمنا واتساب'),

  // ---- teachers section (home, after the client logos) ----
  teachersHeading: L('You teach. We handle your page.', 'ركز في الشرح، وسيب صفحتك علينا.'),
  teachersText: L('Designs, captions, reels and a content plan every month.', 'تصميمات وكابشن وريلز وخطة محتوى كل شهر.'),
  teachersButton: L('See the packages', 'شوف الباقات'),
  // ids of the three pieces of work shown; one that's gone is left out
  teachersWorks: ['mw8awusxmcowq', 'mw8b8eoydy512', 'mujskwzz0f7rn'],

  // ---- clients ----
  clientsEyebrow: L('Selected Clients', 'عملاؤنا'),
  clientsHeading: L('Our\nClients', 'عملاؤنا\nوشركاؤنا'),

  // ---- services ("What We Do") ----
  servicesEyebrow: L('What We Do', 'بنعمل إيه'),
  servicesHeading: L('One agency,\nevery creative need.', 'وكالة واحدة،\nكل اللي البراند محتاجه.'),
  services: [
    {
      title: L('Branding & Identity', 'الهوية والعلامة'),
      desc: L('Naming, visual identity systems, and creative direction built to last a decade.', 'تسمية، أنظمة هوية بصرية، وإدارة إبداعية بتفضل سنين.'),
      stat: '',
      image: '',
      tab: L('Branding', 'الهوية'),
      statLabel: L('identities', 'هوية'),
      points: L('Naming & strategy\nLogo & visual identity\nBrand guidelines', 'التسمية والاستراتيجية\nاللوجو والهوية البصرية\nدليل استخدام البراند'),
    },
    {
      title: L('Marketing & Campaigns', 'التسويق والحملات'),
      desc: L('Brand strategy, advertising, and campaigns that stay distinct.', 'استراتيجية، إعلانات، وحملات بتفضل مميزة.'),
      stat: '',
      image: '',
      tab: L('Marketing', 'التسويق'),
      statLabel: L('campaigns', 'حملة'),
      points: L('Brand strategy\nAd campaigns\nLaunch plans', 'استراتيجية البراند\nحملات إعلانية\nخطط الإطلاق'),
    },
    {
      title: L('Social & Content', 'سوشيال ومحتوى'),
      desc: L('Editorial-grade content and social-native creative for every platform.', 'محتوى بمستوى تحريري وإبداع مخصص لكل منصة.'),
      stat: '',
      image: '',
      tab: L('Social', 'السوشيال'),
      statLabel: L('content pieces', 'قطعة محتوى'),
      points: L('Content planning\nSocial-native design\nMonthly management', 'تخطيط المحتوى\nتصميم مخصص للسوشيال\nإدارة شهرية'),
    },
    {
      title: L('Motion, Video & Photo', 'موشن وفيديو وتصوير'),
      desc: L('Motion graphics, video production, and product photography, end to end.', 'موشن جرافيك، إنتاج فيديو، وتصوير منتجات من الألف للياء.'),
      stat: '',
      image: '',
      tab: L('Motion & Video', 'موشن وفيديو'),
      statLabel: L('videos', 'فيديو'),
      points: L('Motion graphics\nVideo production\nProduct photography', 'موشن جرافيك\nإنتاج فيديو\nتصوير منتجات'),
    },
  ],

  // ---- selected work ----
  workEyebrow: L('Selected Work', 'أعمال مختارة'),
  workHeading: L('Our projects\nhighlight.', 'مشاريعنا\nالمميزة.'),

  // ---- portfolio page ----
  portfolioEyebrow: L('Selected Work', 'أعمال مختارة'),
  portfolioHeading: L('Our\nPortfolio', 'أعمالنا\nومشاريعنا'),

  // ---- our impact ----
  impactEyebrow: L('Our Impact', 'أثرنا'),
  impactHeading: L('Numbers that\nspeak for us.', 'أرقام\nبتتكلم عننا.'),
  // kind: projects and clients are counted from the admin's own lists
  // (lib/stats.js). All are off, which leaves the whole section off the site;
  // ticking Show on one in the admin brings it back.
  impact: [
    { kind: 'projects', show: false, value: '', color: 'var(--violet)', label: L('Pieces of work', 'عمل'), sub: L('In our portfolio right now', 'موجودين في صفحة الأعمال دلوقتي') },
    { kind: 'clients', show: false, value: '', color: 'var(--cobalt)', label: L('Clients', 'عملاء'), sub: L('We’ve worked with', 'اشتغلنا معاهم') },
    { kind: 'views', show: false, value: '', color: 'var(--tangerine)', label: L('Views', 'مشاهدة'), sub: L('Views on all platforms', 'مشاهدات على كل المنصات') },
    { kind: 'identities', show: false, value: '', color: 'var(--aqua)', label: L('Identities', 'هوية'), sub: L('Brand identities designed', 'هويات صممناها') },
  ],

  // ---- about ----
  aboutEyebrow: L('About KEDA', 'عن كده'),
  aboutHeading: L('The agency\nbehind the work.', 'الوكالة\nاللي ورا الشغل.'),
  aboutBody: L(
    '"Keda" is the everyday Egyptian word for "exactly that" — the moment something finally feels right. That reaction is what we design for. KEDA is a Cairo-based creative partner building premium, timeless brands for the Egyptian and MENA market — bold, minimal and confident, never loud.',
    '«كده» كلمة مصرية معناها «بالظبط كده» — اللحظة اللي الحاجة تحس فيها إنها مظبوطة. الإحساس ده هو اللي بنصمّم عشانه. كده شريك إبداعي في القاهرة بيبني براندات بريميوم وخالدة للسوق المصري والعربي — جريء، بسيط، وواثق من غير مبالغة.'
  ),

  // ---- about page (dedicated page panel) ----
  aboutPanelHeading: L('Who are we?', 'إحنا مين؟'),
  aboutImage: '',
  aboutSideLabel: L('KEDA', 'كده'),

  // ---- contact page ----
  contactHeadingLine1: L("Let's start", 'يلا نبدأ'),
  contactHeadingLine2: L('the project.', 'مشروعك.'),
  contactDropLabel: L('Drop a line', 'راسلنا على'),

  // ---- call to action ----
  ctaLine1: L("Let's make it keda.", 'خليها كده.'),
  ctaLine2: L('Message us and we start.', 'ابعتلنا ونبدأ.'),
  ctaButton: L('Start a project', 'ابدأ مشروعك'),

  // ---- footer ----
  footerNote: L('© 2026 KEDA — Brand & Creative Agency, Cairo', '© 2026 كده — وكالة علامات وإبداع، القاهرة'),
};

// ---- merge helpers ----
function isLoc(v) {
  return v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'ar' in v);
}
function mergeLoc(saved, def) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const en = typeof s.en === 'string' && s.en.trim() !== '' ? s.en : def.en;
  const ar = typeof s.ar === 'string' && s.ar.trim() !== '' ? s.ar : def.ar;
  // allow intentionally-empty heroHeading (both blank) to pass through
  return { en: s.en === '' && def.en === '' ? '' : en, ar: s.ar === '' && def.ar === '' ? '' : ar };
}

const SERVICE_EXTRAS = ['tab', 'statLabel', 'points'];
function serviceExtras(saved) {
  const def = DEFAULTS.services.find((d) => d.title.en === saved?.title?.en) || {};
  const out = {};
  for (const key of SERVICE_EXTRAS) {
    out[key] = saved && key in saved ? mergeLoc(saved[key], { en: '', ar: '' }) : def[key] || { en: '', ar: '' };
  }
  return out;
}

const IMPACT_KINDS = ['projects', 'clients', 'views', 'identities', 'custom'];

// Content saved before the wording last changed (contentVersion) takes the
// new hero, closing line and numbers once. Everything else in it is kept, and
// the next save stamps it, so later edits to those fields stay.
const REPLACED = ['heroLine1', 'heroLine3', 'heroPara', 'heroCtaLabel', 'ctaLine1', 'ctaLine2', 'impact'];
export function migrateSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  if (s.contentVersion === DEFAULTS.contentVersion) return s;
  const out = { ...s, contentVersion: DEFAULTS.contentVersion };
  for (const key of REPLACED) delete out[key];
  if (Array.isArray(s.heroWords) && s.heroWords.length) {
    // the brief's word leads; the owner's other words and colours stay
    const isLead = (w) => w?.text?.ar?.trim() === 'مظبوطة';
    const lead = { ...DEFAULTS.heroWords[0], ...(s.heroWords.find(isLead)?.color ? { color: s.heroWords.find(isLead).color } : {}) };
    const dot = (t) => (typeof t === 'string' && t.trim() ? `${t.trim().replace(/\.$/, '')}.` : '');
    out.heroWords = [lead, ...s.heroWords.filter((w) => !isLead(w)).map((w) => ({ ...w, text: { ...w?.text, en: dot(w?.text?.en) } }))];
  }
  return out;
}

export function mergeSettings(raw = {}) {
  const saved = migrateSettings(raw);
  const out = {};
  for (const key of Object.keys(DEFAULTS)) {
    const def = DEFAULTS[key];
    const val = saved[key];

    if (key === 'heroWords') {
      out[key] = Array.isArray(val) && val.length > 0
        ? val.map((w) => ({
            text: mergeLoc(w?.text, { en: '', ar: '' }),
            color: resolveWordColor(w?.color),
          }))
        : def;
    } else if (key === 'services') {
      out[key] = Array.isArray(val) && val.length > 0
        ? val.map((s) => ({
            title: mergeLoc(s?.title, { en: '', ar: '' }),
            desc: mergeLoc(s?.desc, { en: '', ar: '' }),
            stat: typeof s?.stat === 'string' ? s.stat : '',
            showStat: s?.showStat === true,
            image: typeof s?.image === 'string' ? s.image : '',
            // Added with the 2026 redesign, so services saved before it have
            // none of these. A service still carrying its default title gets
            // the default tab label, stat label and points; one the owner has
            // renamed gets blanks (it falls back to its title as the tab).
            ...serviceExtras(s),
          }))
        : def;
    } else if (key === 'impact') {
      out[key] = Array.isArray(val) && val.length > 0
        ? val.map((it) => ({
            kind: IMPACT_KINDS.includes(it?.kind) ? it.kind : 'custom',
            show: it?.show === true,
            value: typeof it?.value === 'string' ? it.value : '',
            color: typeof it?.color === 'string' && it.color ? it.color : 'var(--green)',
            label: mergeLoc(it?.label, { en: '', ar: '' }),
            sub: mergeLoc(it?.sub, { en: '', ar: '' }),
          }))
        : def;
    } else if (key === 'teachersWorks') {
      out[key] = Array.isArray(val) ? val.filter((id) => typeof id === 'string').slice(0, 3) : def;
    } else if (isLoc(def)) {
      out[key] = mergeLoc(val, def);
    } else if (typeof val === 'string' && val.trim() !== '') {
      out[key] = val;
    } else {
      out[key] = def;
    }
  }
  return out;
}
