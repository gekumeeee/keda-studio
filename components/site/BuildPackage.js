'use client';

import { useEffect, useState } from 'react';
import { pick } from '@/lib/i18n';
import { builderTotal, suggestPlan, serviceLine, fill, fmtNum, whatsappLink } from '@/lib/pricing';

// "Build your package": the client ticks their platforms and counts up
// single services (− / +, or an on/off switch for the monthly ones). The
// single prices aren't shown; only the monthly total, updated at once.
// Below the minimum the request button is off. When a ready package has at
// least everything they picked for about the same money or less, a lime
// note says so and can jump to that package's card. The request goes to
// WhatsApp with the choice written out. Prices and wording live in
// lib/pricing.js (builder), and the packages' contents in plan.includes.
const KEEP = 'kd_build';

export default function BuildPackage({ pricing, lang }) {
  const b = pricing.builder;
  const lb = b.labels;
  const t = (o) => pick(o, lang);
  const cur = t(pricing.currency);
  const startPlatforms = () => b.platforms.filter((p) => p.on).map((p) => p.id);
  const [sel, setSel] = useState({});
  const [plats, setPlats] = useState(startPlatforms);

  // Switching the language loads the other page, so the choice is kept for
  // the tab and picked up again there.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const kept = JSON.parse(sessionStorage.getItem(KEEP) || 'null');
        if (kept) {
          setSel(Object.fromEntries(b.services.map((x) => [x.id, Math.min(x.kind === 'toggle' ? 1 : x.max, Math.max(0, Math.round(Number(kept.sel?.[x.id]) || 0)))])));
          setPlats(b.platforms.filter((p) => kept.plats?.includes(p.id)).map((p) => p.id));
        }
      } catch {
        // storage off or unreadable: start empty
      }
      setReady(true);
    }, 0);
    return () => clearTimeout(id);
  }, [b]);
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({ sel, plats }));
    } catch {
      // storage off: nothing to keep
    }
  }, [ready, sel, plats]);

  const set = (id, n) => setSel((s) => ({ ...s, [id]: n }));
  // a service tied to a platform (thumbnails → YouTube) only counts while
  // that platform is ticked
  const shown = b.services.filter((x) => !x.needs || plats.includes(x.needs));
  const live = Object.fromEntries(shown.map((x) => [x.id, sel[x.id] || 0]));
  const togglePlat = (id) => setPlats((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const total = builderTotal(live, b);
  const picked = shown.filter((x) => live[x.id] > 0);
  const lines = picked.map((x) => serviceLine(x, live[x.id], lang));
  const platNames = b.platforms.filter((p) => plats.includes(p.id)).map((p) => t(p.name));
  const short = total > 0 && total < b.min;
  const noPlat = total > 0 && !plats.length;
  const tip = suggestPlan(live, pricing);

  const message = [
    t(lb.messageHead),
    ...lines.map((l) => `- ${l}`),
    platNames.length ? fill(t(lb.messagePlatforms), { list: platNames.join(lang === 'ar' ? '، ' : ', ') }) : '',
    fill(t(lb.messageTotal), { total: fmtNum(total), cur }),
  ].filter(Boolean).join('\n');
  const href = total >= b.min && plats.length ? whatsappLink(pricing.whatsapp, message) : '';

  const showPlan = (id) => {
    const card = document.getElementById(`plan-${id}`);
    if (!card) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    card.classList.remove('is-picked');
    void card.offsetWidth; // restart the highlight if it's clicked again
    card.classList.add('is-picked');
    clearTimeout(showPlan.t);
    showPlan.t = setTimeout(() => card.classList.remove('is-picked'), 2600);
  };

  return (
    <section className="sec bp-sec" id="build" aria-labelledby="bp-title">
      <div className="wrap">
        <div className="bp-head rv">
          <h2 className="d" id="bp-title">{t(b.heading)}</h2>
          <p>{t(b.sub)}</p>
        </div>

        <div className="bp-grid">
          <div className="bp-col">
          <div className="bp-plats rv" role="group" aria-labelledby="bp-plats-l">
            <span id="bp-plats-l">{t(lb.platforms)}</span>
            <div>
              {b.platforms.map((p) => (
                <button type="button" key={p.id} aria-pressed={plats.includes(p.id)} className="bp-plat" onClick={() => togglePlat(p.id)}>
                  {t(p.name)}
                </button>
              ))}
            </div>
          </div>
          <ul className="bp-list rv">
            {shown.map((x) => {
              const n = sel[x.id] || 0;
              const name = t(x.name);
              return (
                <li className={`bp-item${n ? ' is-on' : ''}`} key={x.id}>
                  <div className="bp-info">
                    <b>{name}</b>
                    <span>{t(x.desc)}</span>
                  </div>
                  {x.kind === 'toggle' ? (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={n > 0}
                      aria-label={name}
                      className="bp-switch"
                      onClick={() => set(x.id, n ? 0 : 1)}
                    >
                      <i aria-hidden="true" />
                      <span>{n ? t(lb.on) : t(lb.off)}</span>
                    </button>
                  ) : (
                    <div className="bp-count" role="group" aria-label={name}>
                      <button type="button" aria-label={`− ${name}`} disabled={!n} onClick={() => set(x.id, Math.max(0, n - 1))}>−</button>
                      <output aria-live="polite">{n}</output>
                      <button type="button" aria-label={`+ ${name}`} disabled={n >= x.max} onClick={() => set(x.id, Math.min(x.max, n + 1))}>+</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          </div>

          <aside className="bp-total" aria-live="polite">
            <p className="bp-sum">{lines.length ? lines.join(' · ') : t(lb.empty)}</p>
            <div className="bp-amount">
              <span>{t(lb.total)}</span>
              <b>{fmtNum(total)}</b>
              <small>{cur} {t(pricing.labels.perMonth)}</small>
            </div>

            {tip ? (
              <div className="bp-tip">
                <p>
                  {fill(t(tip.diff >= 0 ? lb.suggestSave : lb.suggestMore), {
                    plan: t(tip.plan.name),
                    price: fmtNum(tip.plan.price),
                    amount: fmtNum(Math.abs(tip.diff)),
                    cur,
                  })}
                </p>
                <button type="button" className="btn btn-ink" onClick={() => showPlan(tip.plan.id)} data-track={`build:suggest:${tip.plan.id}`}>
                  <span>{t(lb.pick)}</span>
                </button>
              </div>
            ) : null}

            {short ? <p className="bp-min">{fill(t(lb.min), { min: fmtNum(b.min), cur })}</p> : null}
            {noPlat ? <p className="bp-min">{t(lb.noPlatform)}</p> : null}

            <div className="bp-actions">
              {href ? (
                <a className="btn btn-acid bp-send" href={href} target="_blank" rel="noopener noreferrer" data-track="whatsapp:build">
                  <span>{t(lb.send)}</span>
                </a>
              ) : (
                <button type="button" className="btn btn-acid bp-send" disabled>
                  <span>{t(lb.send)}</span>
                </button>
              )}
              {picked.length ? (
                <button type="button" className="bp-reset" onClick={() => { setSel({}); setPlats(startPlatforms()); }}>{t(lb.reset)}</button>
              ) : null}
            </div>
          </aside>
        </div>

        {(b.notes[lang] || []).length ? (
          <ul className="pr-notes bp-notes rv">
            {b.notes[lang].map((n) => <li key={n}>{n}</li>)}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
