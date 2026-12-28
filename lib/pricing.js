// The price page's content: the packages, the 1/3/6-month terms and their
// discounts, the WhatsApp number the "Book" buttons open, the add-on line,
// the small print and the FAQ — all bilingual. These defaults are the
// published prices; the admin's Prices tab saves an edited copy to the store
// (the `pricing` bucket), and mergePricing() lays that over these so a
// field left out of a save falls back to the default rather than vanishing.
// Plain data and math only, so the API, the page and the admin all share it.

import { DEFAULT_OFFER, cleanOffer } from './offer';

const L = (en, ar) => ({ en, ar });

export const DEFAULT_PRICING = {
  whatsapp: '01018418209',
  currency: L('LE', 'ج'),
  eyebrow: L('Packages', 'الباقات'),
  heading: L('KEDA packages', 'باقات KEDA'),
  sub: L(
    'Everything is clear: how many designs, how many reels, and everything you get — written down.',
    'كل حاجة واضحة: عدد التصميمات، عدد الريلز، وكل اللي هتاخده مكتوب.'
  ),
  // the dated offer badge over the cards (lib/offer.js); off until the admin
  // gives it an end date. The next line is the small text by each price.
  promo: DEFAULT_OFFER,
  offerLabel: L('Price after discount', 'السعر بعد الخصم'),
  // where the work is published, shown on every card
  platforms: L('Facebook & YouTube', 'فيسبوك ويوتيوب'),
  terms: [
    { months: 1, discount: 0, label: L('Monthly', 'شهري'), badge: L('', ''), extra: L('', '') },
    { months: 3, discount: 10, label: L('3 months', '3 شهور'), badge: L('Save 10%', 'وفّر 10%'), extra: L('', '') },
    { months: 6, discount: 15, label: L('6 months', '6 شهور'), badge: L('Save 15%', 'وفّر 15%'), extra: L('Biggest saving', 'أكبر توفير') },
  ],
  // bump when the default packages change, so an older copy saved from the
  // admin doesn't hide the new ones (see mergePricing)
  plansVersion: 2,
  plans: [
    {
      id: 'start',
      name: L('Start', 'البداية'),
      badge: L('', ''),
      featured: false,
      price: 8000,
      // what's inside, counted in the "build your package" services below;
      // the struck-through price is worked out from these
      includes: { design: 15, cut: 6, thumb: 8, manage: 1 },
      items: L(
        ['15 social media designs + a caption for each', '6 reels cut from your videos', 'Thumbnail + SEO for 8 YouTube videos', 'Monthly content plan', 'Publishing and scheduling'],
        ['15 تصميم سوشيال ميديا + كابشن لكل تصميم', '6 ريلز مقصوصة من فيديوهاتك', 'ثامبنيل + SEO لـ 8 فيديوهات يوتيوب', 'خطة محتوى شهرية', 'نشر وجدولة']
      ),
    },
    {
      id: 'growth',
      name: L('Growth', 'النمو'),
      badge: L('Most popular', 'الأكثر طلباً'),
      featured: true,
      price: 11000,
      includes: { design: 20, cut: 8, studio: 1, thumb: 8, manage: 1 },
      items: L(
        ['20 social media designs + a caption for each', '8 reels cut from your videos', '1 reel shot and edited in the studio', 'Thumbnail + SEO for 8 YouTube videos', 'Monthly content plan', 'Publishing and scheduling'],
        ['20 تصميم سوشيال ميديا + كابشن لكل تصميم', '8 ريلز مقصوصة من فيديوهاتك', '1 ريل تصوير + مونتاج في الاستوديو', 'ثامبنيل + SEO لـ 8 فيديوهات يوتيوب', 'خطة محتوى شهرية', 'نشر وجدولة']
      ),
    },
    {
      id: 'full',
      name: L('Full', 'الكاملة'),
      badge: L('Best value', 'أفضل قيمة'),
      featured: false,
      price: 15000,
      includes: { design: 30, cut: 10, studio: 2, thumb: 12, manage: 1, replies: 1 },
      items: L(
        ['30 social media designs + a caption for each', '10 reels cut from your videos', '2 reels shot and edited in the studio', 'Thumbnail + SEO for 12 YouTube videos', 'Monthly content plan', 'Publishing and scheduling', 'Replies to messages and comments', 'Monthly results report'],
        ['30 تصميم سوشيال ميديا + كابشن لكل تصميم', '10 ريلز مقصوصة من فيديوهاتك', '2 ريل تصوير + مونتاج في الاستوديو', 'ثامبنيل + SEO لـ 12 فيديو يوتيوب', 'خطة محتوى شهرية', 'نشر وجدولة', 'الرد على الرسايل والكومنتات', 'تقرير شهري بالنتايج']
      ),
    },
  ],
  // "Build your package": single services the client counts up, priced per
  // unit. kind 'count' has a − / + counter up to max; 'toggle' is on or off
  // (a monthly service). one / many are the summary line's wording.
  builder: {
    heading: L('Build your package', 'اعمل باقتك'),
    sub: L('Need just a service or two? Pick what you need and set the number.', 'محتاج خدمة أو اتنين بس؟ اختار اللي محتاجه وحدد العدد.'),
    min: 4000,
    // where the work goes: the client ticks the ones they use. It doesn't
    // change the price; it goes into the request, and the YouTube-only
    // service shows only when YouTube is ticked.
    platforms: [
      { id: 'facebook', name: L('Facebook', 'فيسبوك'), on: true },
      { id: 'youtube', name: L('YouTube', 'يوتيوب'), on: true },
      { id: 'instagram', name: L('Instagram', 'إنستجرام'), on: false },
      { id: 'tiktok', name: L('TikTok', 'تيك توك'), on: false },
    ],
    services: [
      { id: 'design', kind: 'count', price: 350, max: 60,
        name: L('Post design + caption', 'تصميم بوست + كابشن'), desc: L('A social media design with its caption written', 'تصميم سوشيال ميديا ومعاه الكابشن مكتوب'), unit: L('per design', 'للتصميم'),
        one: L('1 design', 'تصميم واحد'), many: L('{n} designs', '{n} تصميمات'), lots: L('{n} designs', '{n} تصميم') },
      { id: 'cut', kind: 'count', price: 400, max: 30,
        name: L('Reel cut from your videos', 'ريل مقصوص من فيديوهاتك'), desc: L('We cut and edit a reel from footage you already have', 'بنقص ونمنتج ريل من فيديوهات عندك'), unit: L('per reel', 'للريل'),
        one: L('1 cut reel', 'ريل مقصوص واحد'), many: L('{n} cut reels', '{n} ريلز مقصوصة'), lots: L('{n} cut reels', '{n} ريل مقصوص') },
      { id: 'studio', kind: 'count', price: 1000, max: 10,
        name: L('Studio reel: shoot + edit', 'ريل تصوير + مونتاج في الاستوديو'), desc: L('Shot in our partner studio and delivered ready to post', 'تصوير في الاستوديو الشريك ومونتاج جاهز للنشر'), unit: L('per reel', 'للريل'),
        one: L('1 studio reel', 'ريل تصوير واحد'), many: L('{n} studio reels', '{n} ريلز تصوير'), lots: L('{n} studio reels', '{n} ريل تصوير') },
      { id: 'thumb', kind: 'count', price: 150, max: 30, needs: 'youtube',
        name: L('YouTube thumbnail + SEO', 'ثامبنيل + SEO لفيديو يوتيوب'), desc: L('A thumbnail plus title, description and tags', 'ثامبنيل وعنوان ووصف وتاجز للفيديو'), unit: L('per video', 'للفيديو'),
        one: L('1 thumbnail + SEO', 'ثامبنيل واحد + SEO'), many: L('{n} thumbnails + SEO', '{n} ثامبنيل + SEO'), lots: L('{n} thumbnails + SEO', '{n} ثامبنيل + SEO') },
      { id: 'lecture', kind: 'count', price: 200, max: 40,
        name: L('Lecture filming in the smart-screen hall', 'تصوير محاضرات في قاعة الشاشة السمارت'), desc: L('Recording your lectures in a hall with a smart screen', 'تسجيل محاضراتك في قاعة فيها شاشة سمارت'), unit: L('per hour', 'للساعة'),
        one: L('1 hour of lecture filming', 'ساعة تصوير محاضرات'), many: L('{n} hours of lecture filming', '{n} ساعات تصوير محاضرات'), lots: L('{n} hours of lecture filming', '{n} ساعة تصوير محاضرات') },
      { id: 'manage', kind: 'toggle', price: 2500, max: 1,
        name: L('Content plan + publishing & management', 'خطة محتوى + نشر وإدارة'), desc: L('A monthly plan, then we schedule and publish everything', 'خطة شهرية، وبعدين بنجدول وننشر كل حاجة'), unit: L('monthly', 'شهرياً'),
        one: L('Content plan + publishing', 'خطة محتوى + نشر وإدارة'), many: L('Content plan + publishing', 'خطة محتوى + نشر وإدارة') },
      { id: 'replies', kind: 'toggle', price: 1500, max: 1,
        name: L('Replies to messages & comments', 'الرد على الرسايل والكومنتات'), desc: L('We answer your page’s messages and comments', 'بنرد على رسايل وكومنتات صفحتك'), unit: L('monthly', 'شهرياً'),
        one: L('Replies to messages & comments', 'الرد على الرسايل والكومنتات'), many: L('Replies to messages & comments', 'الرد على الرسايل والكومنتات') },
    ],
    labels: {
      total: L('Monthly total', 'الإجمالي الشهري'),
      empty: L('Pick a service to start', 'اختار خدمة عشان تبدأ'),
      send: L('Send your request', 'ابعت طلبك'),
      reset: L('Start over', 'ابدأ من جديد'),
      min: L('The minimum order is {min} {cur}', 'الحد الأدنى للطلب {min} {cur}'),
      suggestSave: L('The {plan} package has all of this and more for just {price} {cur} — save {amount} {cur}', 'باقة {plan} فيها كل ده وأكتر بـ {price} {cur} بس — وفّر {amount} {cur}'),
      suggestMore: L('The {plan} package has all of this and more for {price} {cur} — only {amount} {cur} more', 'باقة {plan} فيها كل ده وأكتر بـ {price} {cur} — بفرق {amount} {cur} بس'),
      pick: L('Choose the package', 'اختار الباقة'),
      platforms: L('Your platforms', 'منصاتك'),
      noPlatform: L('Pick at least one platform', 'اختار منصة واحدة على الأقل'),
      messagePlatforms: L('Platforms: {list}', 'المنصات: {list}'),
      on: L('On', 'مفعّل'),
      off: L('Off', 'مقفول'),
      messageHead: L('Hi, I’d like a custom package:', 'أهلاً، عايز أعمل باقة خاصة:'),
      messageTotal: L('Total: {total} {cur} a month', 'الإجمالي: {total} {cur} شهرياً'),
    },
    notes: L(
      ['Prices are monthly; the 3- and 6-month discounts apply to the ready packages only.', 'Editing long lecture videos isn’t included.', 'Prices don’t include the paid advertising budget.'],
      ['الأسعار شهرية، وخصومات الـ 3 والـ 6 شهور على الباقات الجاهزة بس.', 'مونتاج فيديوهات المحاضرات الطويلة مش ضمن الخدمات.', 'الأسعار مش شاملة ميزانية الإعلانات الممولة.']
    ),
  },
  addon: L('Extra reel: 1,000 LE per reel', 'ريل إضافي: 1,000 ج للريل'),
  notes: L(
    [
      'Prices don’t include the paid advertising budget.',
      'Reels are shot in a partner studio in Dokki.',
      'Payment is in advance at the start of each month, or once for the 3- and 6-month packages.',
    ],
    [
      'الأسعار مش شاملة ميزانية الإعلانات الممولة.',
      'تصوير الريلز بيتم في استوديو شريك في الدقي.',
      'الدفع مقدم في أول كل شهر، أو مرة واحدة لباقات الـ 3 والـ 6 شهور.',
    ]
  ),
  faq: [
    {
      q: L('Can I change my package after I start?', 'ينفع أغير الباقة بعد ما أبدأ؟'),
      a: L('Yes — you can move up to a bigger package any time, and the difference counts from the start of the next month.', 'أيوه، تقدر تطلع لباقة أكبر في أي وقت، والفرق بيتحسب من أول الشهر الجاي.'),
    },
    {
      q: L('Where is the filming?', 'التصوير بيبقى فين؟'),
      a: L('In a fully equipped partner studio in Dokki, and the edit is delivered ready to post.', 'في استوديو شريك مجهز في الدقي، والمونتاج بيتسلم جاهز للنشر.'),
    },
    {
      q: L('Who writes the captions and the content?', 'مين بيكتب الكابشن والمحتوى؟'),
      a: L('The KEDA team makes the content plan and writes the captions, and you approve them before anything is posted.', 'فريق KEDA بيعمل خطة المحتوى ويكتب الكابشن، وحضرتك بتوافق عليها قبل النشر.'),
    },
    {
      q: L('Is paid advertising included?', 'الإعلانات الممولة داخلة في الباقة؟'),
      a: L('No — the ad budget is set separately, depending on your goal.', 'لأ، ميزانية الإعلانات بتتحدد لوحدها على حسب هدفك.'),
    },
  ],
  // the page's smaller wording. {words} in braces are filled in on the page:
  // {before} {amount} {total} {pct} {cur} {plan} {term}
  labels: {
    perMonth: L('/ month', '/ شهرياً'),
    book: L('Book this package', 'احجز الباقة'),
    platforms: L('Platforms:', 'المنصات:'),
    pctOff: L('{pct}% off', 'خصم {pct}%'),
    separate: L('Instead of {before} {cur} for each service on its own', 'بدل {before} {cur} لو اتطلبت كل خدمة لوحدها'),
    saveMonthly: L('Save {amount} {cur} a month', 'وفّر {amount} {cur} كل شهر'),
    total: L('{total} {cur} in total, paid up front', 'إجمالي {total} {cur} تدفع مقدم'),
    saved: L('You save {amount} {cur}', 'وفّرت {amount} {cur}'),
    faqEyebrow: L('FAQ', 'أسئلة'),
    faqTitle: L('Questions? Answers.', 'أسئلة شائعة'),
    bookMessage: L("Hi, I'd like to book the {plan} package ({term})", 'أهلاً، عايز أحجز باقة {plan} ({term})'),
    ctaMessage: L('Hi, I’d like to know which package suits my page', 'أهلاً، عايز أعرف الباقة الأنسب لصفحتي'),
  },
  cta: {
    heading: L('Not sure which package?', 'مش عارف تختار أنهي باقة؟'),
    lead: L('Talk to us and we’ll tell you what fits your page.', 'كلمنا وهنقولك الأنسب لصفحتك.'),
    button: L('Talk to us on WhatsApp', 'كلمنا على واتساب'),
  },
};

// ---- normalising what the admin saves ----
const text = (v, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const loc = (v, fallback, max) => ({
  en: v && typeof v === 'object' && typeof v.en === 'string' ? text(v.en, max) : fallback.en,
  ar: v && typeof v === 'object' && typeof v.ar === 'string' ? text(v.ar, max) : fallback.ar,
});
const list = (v, fallback, max = 40) => {
  const one = (arr, fb) => (Array.isArray(arr) ? arr.map((x) => text(x, 300)).filter(Boolean).slice(0, max) : fb);
  return { en: one(v?.en, fallback.en), ar: one(v?.ar, fallback.ar) };
};
const money = (v, fallback) => {
  const n = Number(String(v ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && String(v ?? '').trim() !== '' ? Math.round(n) : fallback;
};

// The stored copy laid over the defaults, cleaned. Used both when saving
// (so only well-formed data is stored) and when reading (so old or partial
// saves still render).
export function mergePricing(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const d = DEFAULT_PRICING;
  const blankL = L('', '');
  const terms = Array.isArray(s.terms) && s.terms.length ? s.terms : d.terms;
  // an admin copy saved before the packages last changed is set aside
  const plans = Array.isArray(s.plans) && s.plans.length && s.plansVersion === d.plansVersion ? s.plans : d.plans;
  const builder = mergeBuilder(s.builder);
  const faq = Array.isArray(s.faq) ? s.faq : d.faq;
  return {
    whatsapp: typeof s.whatsapp === 'string' ? text(s.whatsapp, 30) : d.whatsapp,
    currency: loc(s.currency, d.currency, 12),
    eyebrow: loc(s.eyebrow, d.eyebrow, 60),
    heading: loc(s.heading, d.heading, 120),
    sub: loc(s.sub, d.sub),
    promo: cleanOffer(s.promo),
    offerLabel: loc(s.offerLabel, d.offerLabel, 60),
    platforms: loc(s.platforms, d.platforms, 80),
    terms: terms.slice(0, 4).map((t, i) => {
      const fb = d.terms[i] || { months: 1, discount: 0, label: blankL, badge: blankL, extra: blankL };
      const months = Math.min(24, Math.max(1, Math.round(money(t?.months, fb.months))));
      return {
        months,
        discount: Math.min(90, Math.max(0, money(t?.discount, fb.discount))),
        label: loc(t?.label, fb.label, 40),
        badge: loc(t?.badge, fb.badge, 40),
        extra: loc(t?.extra, fb.extra, 40),
      };
    }),
    plans: plans.slice(0, 6).map((p, i) => {
      const fb = d.plans[i] || { id: `plan-${i + 1}`, name: blankL, badge: blankL, featured: false, price: 0, separate: 0, items: { en: [], ar: [] } };
      const includes = cleanIncludes(p?.includes ?? (p === d.plans[i] ? fb.includes : undefined), builder);
      return {
        id: text(p?.id, 40) || fb.id || `plan-${i + 1}`,
        name: loc(p?.name, fb.name, 60),
        badge: loc(p?.badge, fb.badge, 40),
        featured: typeof p?.featured === 'boolean' ? p.featured : fb.featured,
        price: money(p?.price, fb.price),
        // with a list of what's inside, the "before" price is those services
        // at their single prices; otherwise it's whatever was typed
        separate: includes ? builderTotal(includes, builder) : money(p?.separate, fb.separate || 0),
        includes,
        items: list(p?.items, fb.items),
      };
    }),
    plansVersion: d.plansVersion,
    builder,
    addon: loc(s.addon, d.addon),
    notes: list(s.notes, d.notes, 12),
    faq: faq.slice(0, 20).map((f, i) => {
      const fb = d.faq[i] || { q: blankL, a: blankL };
      return { q: loc(f?.q, fb.q, 200), a: loc(f?.a, fb.a, 1000) };
    }).filter((f) => f.q.en || f.q.ar),
    labels: Object.fromEntries(Object.entries(d.labels).map(([k, v]) => [k, loc(s.labels?.[k], v, 200)])),
    cta: {
      heading: loc(s.cta?.heading, d.cta.heading, 120),
      lead: loc(s.cta?.lead, d.cta.lead, 300),
      button: loc(s.cta?.button, d.cta.button, 60),
    },
  };
}

// Fills a wording template: fill('Save {amount} {cur}', { amount: '1,500', cur: 'LE' }).
export function fill(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}

// ---- "build your package" ----
// The services come from the defaults; a saved copy may only change a
// service's price, its limit and its wording.
function mergeBuilder(saved) {
  const d = DEFAULT_PRICING.builder;
  const s = saved && typeof saved === 'object' ? saved : {};
  const byId = Object.fromEntries((Array.isArray(s.services) ? s.services : []).filter((x) => x && x.id).map((x) => [x.id, x]));
  return {
    heading: loc(s.heading, d.heading, 80),
    sub: loc(s.sub, d.sub, 200),
    min: money(s.min, d.min),
    platforms: d.platforms.map((x) => ({ id: x.id, name: x.name, on: x.on })),
    services: d.services.map((x) => {
      const v = byId[x.id] || {};
      return {
        id: x.id,
        kind: x.kind,
        needs: x.needs || '',
        price: money(v.price, x.price),
        max: x.kind === 'toggle' ? 1 : Math.min(500, Math.max(1, money(v.max, x.max))),
        name: loc(v.name, x.name, 120),
        desc: loc(v.desc, x.desc, 200),
        unit: loc(v.unit, x.unit, 40),
        one: loc(v.one, x.one, 80),
        many: loc(v.many, x.many, 80),
        lots: loc(v.lots, x.lots || x.many, 80),
      };
    }),
    labels: Object.fromEntries(Object.entries(d.labels).map(([k, v]) => [k, loc(s.labels?.[k], v, 200)])),
    notes: list(s.notes, d.notes, 8),
  };
}

// A package's contents as { serviceId: count }, kept to known services.
function cleanIncludes(inc, builder) {
  if (!inc || typeof inc !== 'object') return null;
  const out = {};
  builder.services.forEach((x) => {
    const n = Math.min(x.max, Math.max(0, Math.round(Number(inc[x.id]) || 0)));
    if (n) out[x.id] = n;
  });
  return Object.keys(out).length ? out : null;
}

// What a choice of { serviceId: count } costs a month.
export function builderTotal(sel, builder) {
  return builder.services.reduce((sum, x) => sum + (Number(sel?.[x.id]) || 0) * x.price, 0);
}

// How much dearer than the client's own total a package may be and still be
// suggested ("about the same price, and you get more").
export const SUGGEST_MARGIN = 0.1;

// The cheapest package that has at least as much of every service the client
// picked and costs less than, or about the same as, their total. null when
// none does (for instance when they picked something no package has).
export function suggestPlan(sel, pricing) {
  const total = builderTotal(sel, pricing.builder);
  if (!total) return null;
  const picked = pricing.builder.services.filter((x) => Number(sel?.[x.id]) > 0);
  const fits = pricing.plans
    .filter((p) => p.includes && picked.every((x) => (p.includes[x.id] || 0) >= sel[x.id]))
    .filter((p) => p.price <= total * (1 + SUGGEST_MARGIN))
    .sort((a, b) => a.price - b.price);
  if (!fits.length) return null;
  return { plan: fits[0], total, diff: total - fits[0].price };
}

// One service's line in the summary and the WhatsApp message: "10 designs".
// Arabic counts above ten take the singular (15 تصميم), hence `lots`.
export function serviceLine(x, n, lang) {
  const t = (o) => (o && o[lang]) || '';
  if (n === 1 || x.kind === 'toggle') return t(x.one);
  return fill(t(n > 10 && x.lots ? x.lots : x.many), { n });
}

// ---- the money ----
export const fmtNum = (n) => Math.round(n || 0).toLocaleString('en-US');

// What one package costs on one term: the per-month price after the term's
// discount, the total paid up front, and what that saves against paying the
// monthly price every month.
export function termPrice(plan, term) {
  const monthly = Math.round(plan.price * (1 - term.discount / 100));
  const total = monthly * term.months;
  return { monthly, total, saved: plan.price * term.months - total };
}

// wa.me wants the number in international form, digits only. A local
// Egyptian number (01xxxxxxxxx) gets the 20 country code.
export function whatsappLink(phone, message) {
  let digits = String(phone || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `20${digits.slice(1)}`;
  if (!digits) return '';
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

// Everything one card shows for one term, worked out once so the page and
// the admin's editor say exactly the same thing.
export function cardView(plan, term, pricing, lang) {
  const t = (o) => (o && o[lang]) || '';
  const lb = pricing.labels;
  const cur = t(pricing.currency);
  const p = termPrice(plan, term);
  const multi = term.months > 1 && term.discount > 0;
  // the price before any discount: what the services cost on their own
  const before = plan.separate > plan.price ? plan.separate : plan.price;
  const shown = multi ? p.monthly : plan.price;
  const pct = before > shown ? Math.round((1 - shown / before) * 100) : 0;
  const vars = { cur, before: fmtNum(before), total: fmtNum(p.total), pct, plan: t(plan.name), term: t(term.label) };
  let line = '';
  let save = '';
  if (multi) {
    line = fill(t(lb.total), vars);
    save = fill(t(lb.saved), { ...vars, amount: fmtNum(p.saved) });
  } else if (plan.separate > plan.price) {
    line = fill(t(lb.separate), vars);
    save = fill(t(lb.saveMonthly), { ...vars, amount: fmtNum(plan.separate - plan.price) });
  }
  return {
    cur,
    shown: fmtNum(shown),
    before: pct ? `${fmtNum(before)} ${cur}` : '',
    pct: pct ? fill(t(lb.pctOff), vars) : '',
    line,
    save,
    message: fill(t(lb.bookMessage), vars),
  };
}
