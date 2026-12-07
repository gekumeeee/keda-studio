// The price page's content: the packages, the 1/3/6-month terms and their
// discounts, the WhatsApp number the "Book" buttons open, the add-on line,
// the small print and the FAQ — all bilingual. These defaults are the
// published prices; the admin's Prices tab saves an edited copy to the store
// (the `pricing` bucket), and mergePricing() lays that over these so a
// field left out of a save falls back to the default rather than vanishing.
// Plain data and math only, so the API, the page and the admin all share it.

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
  // the offer: a ribbon over the cards and the line beside each price
  offer: L('Launch offer — every package is discounted', 'عرض خاص — كل الباقات عليها خصم'),
  offerLabel: L('Price after discount', 'السعر بعد الخصم'),
  // where the work is published, shown on every card
  platforms: L('Facebook & YouTube', 'فيسبوك ويوتيوب'),
  terms: [
    { months: 1, discount: 0, label: L('Monthly', 'شهري'), badge: L('', ''), extra: L('', '') },
    { months: 3, discount: 10, label: L('3 months', '3 شهور'), badge: L('Save 10%', 'وفّر 10%'), extra: L('', '') },
    { months: 6, discount: 15, label: L('6 months', '6 شهور'), badge: L('Save 15%', 'وفّر 15%'), extra: L('Biggest saving', 'أكبر توفير') },
  ],
  plans: [
    {
      id: 'start',
      name: L('Start', 'البداية'),
      badge: L('', ''),
      featured: false,
      price: 8000,
      separate: 9500,
      items: L(
        ['15 social media designs + a caption for each', 'Monthly content plan', 'Publishing and scheduling on Facebook & YouTube'],
        ['15 تصميم سوشيال ميديا + كابشن لكل تصميم', 'خطة محتوى شهرية', 'نشر وجدولة على فيسبوك ويوتيوب']
      ),
    },
    {
      id: 'growth',
      name: L('Growth', 'النمو'),
      badge: L('Most popular', 'الأكثر طلباً'),
      featured: true,
      price: 11000,
      separate: 13000,
      items: L(
        ['1 reel (shot and edited in a professional studio)', '20 social media designs + a caption for each', 'Monthly content plan', 'Publishing and scheduling on Facebook & YouTube'],
        ['1 ريل (تصوير + مونتاج في استوديو احترافي)', '20 تصميم سوشيال ميديا + كابشن لكل تصميم', 'خطة محتوى شهرية', 'نشر وجدولة على فيسبوك ويوتيوب']
      ),
    },
    {
      id: 'full',
      name: L('Full', 'الكاملة'),
      badge: L('Best value', 'أفضل قيمة'),
      featured: false,
      price: 15000,
      separate: 21000,
      items: L(
        ['2 reels (shot and edited in a professional studio)', '30 social media designs + a caption for each', 'Monthly content plan', 'Publishing and scheduling on Facebook & YouTube', 'Monthly results report'],
        ['2 ريل (تصوير + مونتاج في استوديو احترافي)', '30 تصميم سوشيال ميديا + كابشن لكل تصميم', 'خطة محتوى شهرية', 'نشر وجدولة على فيسبوك ويوتيوب', 'تقرير شهري بالنتايج']
      ),
    },
  ],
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
  const plans = Array.isArray(s.plans) && s.plans.length ? s.plans : d.plans;
  const faq = Array.isArray(s.faq) ? s.faq : d.faq;
  return {
    whatsapp: typeof s.whatsapp === 'string' ? text(s.whatsapp, 30) : d.whatsapp,
    currency: loc(s.currency, d.currency, 12),
    eyebrow: loc(s.eyebrow, d.eyebrow, 60),
    heading: loc(s.heading, d.heading, 120),
    sub: loc(s.sub, d.sub),
    offer: loc(s.offer, d.offer, 120),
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
      return {
        id: text(p?.id, 40) || fb.id || `plan-${i + 1}`,
        name: loc(p?.name, fb.name, 60),
        badge: loc(p?.badge, fb.badge, 40),
        featured: typeof p?.featured === 'boolean' ? p.featured : fb.featured,
        price: money(p?.price, fb.price),
        separate: money(p?.separate, fb.separate),
        items: list(p?.items, fb.items),
      };
    }),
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
