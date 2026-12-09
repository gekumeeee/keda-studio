'use client';

import { useState } from 'react';
import { pick } from '@/lib/i18n';
import { cardView, whatsappLink } from '@/lib/pricing';
import { CheckIcon } from './Icons';

// The offer ribbon, the term switch and the package cards. Every card shows
// its price before the discount struck through with the % off, then the
// price after it; switching the term re-prices every card in place (the
// per-month price, the total paid up front and what that saves).
// "Book" opens WhatsApp with the package and term already written. All the
// wording comes from the pricing content (lib/pricing.js, admin Prices tab).
export default function PricingPlans({ pricing, lang }) {
  const [ti, setTi] = useState(0);
  const term = pricing.terms[ti] || pricing.terms[0];
  const lb = pricing.labels;
  const offer = pick(pricing.offer, lang);
  const offerLabel = pick(pricing.offerLabel, lang);
  const platforms = pick(pricing.platforms, lang);

  return (
    <>
      {offer ? <p className="pr-offer rv"><span aria-hidden="true">%</span>{offer}</p> : null}
      <div className="pr-switch-wrap rv">
        <div className="pr-switch" role="radiogroup" aria-label={lang === 'ar' ? 'مدة الاشتراك' : 'Billing term'}>
          {pricing.terms.map((t, i) => (
            <button
              type="button"
              role="radio"
              aria-checked={i === ti}
              key={`${t.months}-${i}`}
              className={i === ti ? 'is-on' : ''}
              onClick={() => setTi(i)}
            >
              <span>{pick(t.label, lang)}</span>
              {pick(t.badge, lang) ? <em>{pick(t.badge, lang)}</em> : null}
              {pick(t.extra, lang) ? <em className="x">{pick(t.extra, lang)}</em> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="pr-grid" style={{ '--n': pricing.plans.length }}>
        {pricing.plans.map((plan, i) => {
          const v = cardView(plan, term, pricing, lang);
          const items = plan.items[lang] || [];
          const href = whatsappLink(pricing.whatsapp, v.message);
          return (
            <article id={`plan-${plan.id}`} className={`pr-card rv${plan.featured ? ' is-featured' : ''}`} style={{ '--d': `${i * 0.07}s` }} key={plan.id}>
              {pick(plan.badge, lang) ? <span className="pr-badge">{plan.featured ? '★ ' : ''}{pick(plan.badge, lang)}</span> : null}
              <h3 className="d">{pick(plan.name, lang)}</h3>
              {v.pct ? (
                <div className="pr-deal">
                  <s>{v.before}</s>
                  <span className="pr-off">{v.pct}</span>
                </div>
              ) : null}
              <div className="pr-price" aria-live="polite">
                <b>{v.shown}</b>
                <span className="pr-cur">{v.cur} {pick(lb.perMonth, lang)}</span>
              </div>
              {v.pct && offerLabel ? <span className="pr-after">{offerLabel}</span> : null}
              <div className="pr-term">
                {v.line ? <span>{v.line}</span> : null}
                {v.save ? <strong>{v.save}</strong> : null}
              </div>
              {platforms ? (
                <div className="pr-platforms">
                  <span>{pick(lb.platforms, lang)}</span>
                  <b>{platforms}</b>
                </div>
              ) : null}
              <ul className="pr-items">
                {items.map((it) => <li key={it}><CheckIcon /><span>{it}</span></li>)}
              </ul>
              {href ? (
                <a className={`btn pr-book ${plan.featured ? 'btn-ink' : 'btn-acid'}`} href={href} target="_blank" rel="noopener noreferrer" data-track={`book:${plan.id}`}>
                  <span>{pick(lb.book, lang)}</span>
                </a>
              ) : null}
            </article>
          );
        })}
      </div>
    </>
  );
}
