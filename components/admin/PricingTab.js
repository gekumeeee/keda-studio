'use client';

import { useEffect, useState } from 'react';
import { cardView, fmtNum } from '@/lib/pricing';
import { offerActive, offerProblem } from '@/lib/offer';

// The admin's Prices tab: the public /price page drawn as it looks — the
// title, the offer ribbon, the term switch, the package cards, the small
// print, the questions and the closing call to action — with every word
// typed straight onto it. Prices re-work themselves as you type, and the
// term switch shows what each term comes to. The few things that aren't
// words on the page (WhatsApp number, months and discounts, the wording
// templates and WhatsApp messages) sit in the settings column beside it.
// One language at a time (the AR/EN switch); prices are shared.

const blank = () => ({ en: '', ar: '' });
const num = (v) => Number(String(v ?? '').replace(/[^0-9.]/g, '')) || 0;

// A word on the page you can type over: an input or a growing textarea that
// looks like the text it edits until you point at it.
function Ed({ value, onChange, area, className = '', dir, placeholder, inputMode, label }) {
  const common = {
    className: `pe-ed ${className}`.trim(),
    value: value ?? '',
    dir,
    placeholder,
    'aria-label': label || placeholder,
    onChange: (e) => onChange(e.target.value),
  };
  return area ? <textarea rows={1} {...common} /> : <input inputMode={inputMode} {...common} />;
}

const WORDING = [
  ['perMonth', 'After the price', '/ month'],
  ['book', 'Book button', ''],
  ['platforms', 'Before the platforms', ''],
  ['pctOff', 'Discount tag', '{pct}'],
  ['separate', 'Monthly: price on its own', '{before} {cur}'],
  ['saveMonthly', 'Monthly: what it saves', '{amount} {cur}'],
  ['total', '3 / 6 months: total', '{total} {cur}'],
  ['saved', '3 / 6 months: what it saves', '{amount} {cur}'],
  ['faqEyebrow', 'Questions — small label', ''],
  ['faqTitle', 'Questions — heading', ''],
  ['bookMessage', 'WhatsApp message when booking', '{plan} {term}'],
  ['ctaMessage', 'WhatsApp message from the bottom button', ''],
];

export default function PricingTab() {
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [lang, setLang] = useState('ar');
  const [ti, setTi] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/pricing')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => { if (!cancelled) { setData(d); setSaved(JSON.stringify(d)); } })
      .catch(() => { if (!cancelled) setError('The prices couldn’t be loaded — refresh to try again.'); });
    return () => { cancelled = true; };
  }, []);

  // leaving with unsaved edits asks first
  const dirty = data !== null && JSON.stringify(data) !== saved;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (error) return <section className="tab-panel active"><div className="panel"><div className="empty">{error}</div></div></section>;
  if (!data) return <section className="tab-panel active"><div className="panel"><div className="empty">Loading the prices…</div></div></section>;

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = (o) => (o && o[lang]) || '';
  const set = (patch) => setData((d) => ({ ...d, ...patch }));
  const setL = (key, v) => set({ [key]: { ...data[key], [lang]: v } });
  const setPromo = (patch) => set({ promo: { ...data.promo, ...patch } });
  const promoProblem = offerProblem(data.promo);
  const setPlan = (i, patch) => set({ plans: data.plans.map((p, k) => (k === i ? { ...p, ...patch } : p)) });
  const setPlanL = (i, key, v) => setPlan(i, { [key]: { ...data.plans[i][key], [lang]: v } });
  const setItems = (i, arr) => setPlan(i, { items: { ...data.plans[i].items, [lang]: arr } });
  const setTerm = (i, patch) => set({ terms: data.terms.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
  const setTermL = (i, key, v) => setTerm(i, { [key]: { ...data.terms[i][key], [lang]: v } });
  const setFaq = (i, key, v) => set({ faq: data.faq.map((f, k) => (k === i ? { ...f, [key]: { ...f[key], [lang]: v } } : f)) });
  const setLabel = (key, v) => set({ labels: { ...data.labels, [key]: { ...data.labels[key], [lang]: v } } });
  const setCta = (key, v) => set({ cta: { ...data.cta, [key]: { ...data.cta[key], [lang]: v } } });
  const notes = data.notes[lang] || [];
  const setNotes = (arr) => set({ notes: { ...data.notes, [lang]: arr } });
  const move = (i, d) => { const a = [...data.plans]; [a[i + d], a[i]] = [a[i], a[i + d]]; set({ plans: a }); };

  // the cards are previewed with numbers, whatever is half-typed in a box
  const term = data.terms[ti] || data.terms[0];
  const previewTerm = { ...term, months: Math.max(1, num(term.months)), discount: num(term.discount) };
  const preview = { ...data, terms: data.terms };

  async function save(e) {
    e?.preventDefault();
    setBusy(true);
    try {
      const clean = { ...data, plans: data.plans.map((p) => ({ ...p, items: { en: (p.items.en || []).filter((x) => x.trim()), ar: (p.items.ar || []).filter((x) => x.trim()) } })) };
      const res = await fetch('/api/pricing', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(clean) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(res.status === 401 ? 'you’ve been signed out. Sign in again and retry' : out.error || 'try again');
      setData(out);
      setSaved(JSON.stringify(out));
      setFlash(true);
      setTimeout(() => setFlash(false), 2500);
    } catch (err) {
      alert(`Saving the prices failed — ${err.message}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="tab-panel active pe">
      <form id="pricing-form" onSubmit={save}>
        <div className="pe-top">
          <p className="pe-hint">Click any word on the page below and type over it. Prices update as you type.</p>
          <div className="pe-top-r">
            <a className="panel-head-link" href="/ar/price" target="_blank" rel="noopener">Open the live page ↗</a>
            <div className="lang-seg">
              <button type="button" className={lang === 'ar' ? 'active' : ''} onClick={() => setLang('ar')}>العربية</button>
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>English</button>
            </div>
          </div>
        </div>

        <div className="pe-layout">
          {/* ---------------- the page ---------------- */}
          <div className="pe-page" dir={dir} lang={lang}>
            <div className="pe-head">
              <Ed className="pe-eyebrow" dir={dir} value={t(data.eyebrow)} onChange={(v) => setL('eyebrow', v)} label="Small label above the title" />
              <Ed className="pe-title" dir={dir} value={t(data.heading)} onChange={(v) => setL('heading', v)} label="Title" />
              <Ed area className="pe-sub" dir={dir} value={t(data.sub)} onChange={(v) => setL('sub', v)} label="Line under the title" />
            </div>

            <div className={`pe-offer${offerActive(data.promo) ? '' : ' is-off'}`}>
              <span aria-hidden="true">%</span>
              <Ed dir={dir} value={t(data.promo.text)} onChange={(v) => setPromo({ text: { ...data.promo.text, [lang]: v } })} label="Offer wording ({date} becomes the end date)" />
            </div>
            <div className="pe-term-edit" dir="ltr">
              <label className="show-check">
                <input type="checkbox" checked={data.promo.on} disabled={!data.promo.until && !data.promo.on} onChange={(e) => setPromo({ on: e.target.checked })} /> <span>Offer on</span>
              </label>
              <label><span>Starts</span><input type="date" className="pe-ed" value={data.promo.from} onChange={(e) => setPromo({ from: e.target.value })} /></label>
              <label><span>Ends</span><input type="date" className="pe-ed" value={data.promo.until} onChange={(e) => setPromo({ until: e.target.value, ...(e.target.value ? {} : { on: false }) })} /></label>
            </div>
            <p className="field-hint" dir="ltr">
              {promoProblem || (!data.promo.until ? 'Set an end date to be able to switch the offer on.' : offerActive(data.promo) ? 'The badge is showing. It goes away by itself after the end date (Cairo time); prices don’t change.' : data.promo.on ? 'On, but today is outside its dates, so the badge isn’t showing.' : 'The offer is off.')}
            </p>

            <div className="pe-switch" role="tablist">
              {data.terms.map((x, i) => (
                <button type="button" key={i} className={i === ti ? 'is-on' : ''} onClick={() => setTi(i)}>
                  <span>{t(x.label) || `${num(x.months)} mo`}</span>
                  {t(x.badge) ? <em>{t(x.badge)}</em> : null}
                  {t(x.extra) ? <em className="x">{t(x.extra)}</em> : null}
                </button>
              ))}
            </div>
            <div className="pe-term-edit">
              <label><span>Months</span><Ed inputMode="numeric" value={term.months} onChange={(v) => setTerm(ti, { months: v })} label="Months" /></label>
              <label><span>Discount %</span><Ed inputMode="numeric" value={term.discount} onChange={(v) => setTerm(ti, { discount: v })} label="Discount %" /></label>
              <label><span>Name</span><Ed dir={dir} value={t(term.label)} onChange={(v) => setTermL(ti, 'label', v)} label="Term name" /></label>
              <label><span>Badge</span><Ed dir={dir} value={t(term.badge)} onChange={(v) => setTermL(ti, 'badge', v)} label="Term badge" /></label>
              <label><span>2nd badge</span><Ed dir={dir} value={t(term.extra)} onChange={(v) => setTermL(ti, 'extra', v)} label="Second badge" /></label>
            </div>

            <div className="pe-grid" style={{ '--n': data.plans.length + 1 }}>
              {data.plans.map((plan, i) => {
                const v = cardView({ ...plan, price: num(plan.price), separate: num(plan.separate) }, previewTerm, preview, lang);
                const items = plan.items[lang] || [];
                return (
                  <article className={`pe-card${plan.featured ? ' is-featured' : ''}`} key={plan.id}>
                    <div className="pe-card-tools" dir="ltr">
                      <button type="button" className={plan.featured ? 'is-on' : ''} title="Highlight this package" onClick={() => set({ plans: data.plans.map((x, k) => ({ ...x, featured: k === i ? !x.featured : false })) })}>★</button>
                      <button type="button" disabled={i === 0} title="Move earlier" onClick={() => move(i, -1)}>←</button>
                      <button type="button" disabled={i === data.plans.length - 1} title="Move later" onClick={() => move(i, 1)}>→</button>
                      <button type="button" className="del" disabled={data.plans.length < 2} title="Remove this package" onClick={() => confirm('Remove this package from the page?') && set({ plans: data.plans.filter((_, k) => k !== i) })}>✕</button>
                    </div>
                    <span className={`pe-badge${t(plan.badge) ? '' : ' is-empty'}`}>
                      <Ed dir={dir} value={t(plan.badge)} onChange={(val) => setPlanL(i, 'badge', val)} placeholder="+ badge" />
                    </span>
                    <Ed className="pe-name" dir={dir} value={t(plan.name)} onChange={(val) => setPlanL(i, 'name', val)} placeholder="Package name" />
                    <div className="pe-deal">
                      <span className="pe-was">
                        {plan.includes ? (
                          <b className="pe-computed" title="Worked out from this package's contents at the single-service prices">{fmtNum(plan.separate)}</b>
                        ) : (
                          <Ed inputMode="numeric" value={plan.separate} onChange={(val) => setPlan(i, { separate: val })} label="Price before the discount" />
                        )}
                        <small>{v.cur}</small>
                      </span>
                      {v.pct ? <span className="pe-off">{v.pct}</span> : <span className="pe-note">price before the discount</span>}
                    </div>
                    <div className="pe-price">
                      {num(term.months) > 1 && num(term.discount) > 0 ? (
                        <b className="pe-computed" title="Worked out from the monthly price and this term's discount">{v.shown}</b>
                      ) : (
                        <Ed className="pe-big" inputMode="numeric" value={plan.price} onChange={(val) => setPlan(i, { price: val })} label="Monthly price" />
                      )}
                      <span>{v.cur} {t(data.labels.perMonth)}</span>
                    </div>
                    {num(term.months) > 1 && num(term.discount) > 0 ? (
                      <p className="pe-auto">Monthly price {fmtNum(num(plan.price))} − {num(term.discount)}% · switch to “{t(data.terms[0].label)}” to change it</p>
                    ) : null}
                    {v.pct ? <Ed className="pe-after" dir={dir} value={t(data.offerLabel)} onChange={(val) => setL('offerLabel', val)} placeholder="Price after discount" /> : null}
                    <div className="pe-term">
                      {v.line ? <span>{v.line}</span> : null}
                      {v.save ? <strong>{v.save}</strong> : null}
                    </div>
                    <div className="pe-platforms">
                      <Ed className="pe-plat-l" dir={dir} value={t(data.labels.platforms)} onChange={(val) => setLabel('platforms', val)} label="Platforms label" />
                      <Ed className="pe-plat" dir={dir} value={t(data.platforms)} onChange={(val) => setL('platforms', val)} placeholder="Platforms (all packages)" />
                    </div>
                    <ul className="pe-items">
                      {items.map((it, k) => (
                        <li key={k}>
                          <i aria-hidden="true">✓</i>
                          <Ed area dir={dir} value={it} onChange={(val) => setItems(i, items.map((x, j) => (j === k ? val : x)))} label={`Item ${k + 1}`} />
                          <button type="button" className="pe-x" title="Remove" onClick={() => setItems(i, items.filter((_, j) => j !== k))}>✕</button>
                        </li>
                      ))}
                    </ul>
                    <button type="button" className="pe-add-item" onClick={() => setItems(i, [...items, ''])}>+ Add a line</button>
                    <div className="pe-book">
                      <Ed dir={dir} value={t(data.labels.book)} onChange={(val) => setLabel('book', val)} label="Book button" />
                    </div>
                  </article>
                );
              })}
              <button type="button" className="pe-add-card" onClick={() => set({ plans: [...data.plans, { id: `plan-${Date.now().toString(36)}`, name: blank(), badge: blank(), featured: false, price: 0, separate: 0, items: { en: [''], ar: [''] } }] })}>
                <span>+</span>Add a package
              </button>
            </div>

            <div className="pe-addon">
              <span>+</span>
              <Ed dir={dir} value={t(data.addon)} onChange={(v) => setL('addon', v)} placeholder="Add-on line (empty hides it)" />
            </div>
            <ul className="pe-notes">
              {notes.map((n, k) => (
                <li key={k}>
                  <Ed area dir={dir} value={n} onChange={(v) => setNotes(notes.map((x, j) => (j === k ? v : x)))} label={`Note ${k + 1}`} />
                  <button type="button" className="pe-x" onClick={() => setNotes(notes.filter((_, j) => j !== k))}>✕</button>
                </li>
              ))}
              <li><button type="button" className="pe-add-item" onClick={() => setNotes([...notes, ''])}>+ Add a note</button></li>
            </ul>

            <div className="pe-faq">
              <div>
                <Ed className="pe-eyebrow" dir={dir} value={t(data.labels.faqEyebrow)} onChange={(v) => setLabel('faqEyebrow', v)} label="Questions label" />
                <Ed className="pe-faq-title" dir={dir} value={t(data.labels.faqTitle)} onChange={(v) => setLabel('faqTitle', v)} label="Questions heading" />
              </div>
              <div className="pe-qas">
                {data.faq.map((f, k) => (
                  <div className="pe-qa" key={k}>
                    <Ed className="pe-q" dir={dir} value={t(f.q)} onChange={(v) => setFaq(k, 'q', v)} placeholder="Question" />
                    <Ed area className="pe-a" dir={dir} value={t(f.a)} onChange={(v) => setFaq(k, 'a', v)} placeholder="Answer" />
                    <button type="button" className="pe-x" onClick={() => set({ faq: data.faq.filter((_, j) => j !== k) })}>✕</button>
                  </div>
                ))}
                <button type="button" className="pe-add-item" onClick={() => set({ faq: [...data.faq, { q: blank(), a: blank() }] })}>+ Add a question</button>
              </div>
            </div>

            <div className="pe-cta">
              <Ed className="pe-cta-h" dir={dir} value={t(data.cta.heading)} onChange={(v) => setCta('heading', v)} label="Closing heading" />
              <Ed className="pe-cta-p" dir={dir} value={t(data.cta.lead)} onChange={(v) => setCta('lead', v)} label="Closing line" />
              <span className="pe-cta-btn"><Ed dir={dir} value={t(data.cta.button)} onChange={(v) => setCta('button', v)} label="Closing button" /></span>
            </div>
          </div>

          {/* ---------------- settings ---------------- */}
          <aside className="pe-side">
            <div className="panel">
              <div className="panel-head"><h3>Booking</h3></div>
              <div className="field">
                <label>WhatsApp number</label>
                <input dir="ltr" value={data.whatsapp} readOnly />
                <p className="field-hint">Change it in Site Content → Contact &amp; social; it’s the same number everywhere.</p>
              </div>
              <div className="field">
                <label>Currency</label>
                <input dir={dir} value={t(data.currency)} onChange={(e) => setL('currency', e.target.value)} />
              </div>
            </div>
            <div className="panel">
              <div className="panel-head"><h3>Wording</h3></div>
              <p className="field-hint" style={{ marginBottom: 10 }}>Words in {'{braces}'} are filled in on the page — keep them.</p>
              {WORDING.map(([key, label, hint]) => (
                <div className="field" key={key}>
                  <label>{label}{hint ? <span className="field-hint-inline"> {hint}</span> : null}</label>
                  <input dir={dir} value={t(data.labels[key])} onChange={(e) => setLabel(key, e.target.value)} />
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="settings-save-bar save-bar">
          <span>{flash ? 'Saved ✓ — the price page is updated' : dirty ? 'Unsaved changes' : 'Everything is saved'}</span>
          <button type="submit" className="add-btn" disabled={busy || !dirty}>{busy ? 'Saving…' : 'Save prices'}</button>
        </div>
      </form>
    </section>
  );
}
