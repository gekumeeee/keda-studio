'use client';

import { imgProps } from '@/lib/images';
import { useEffect, useRef, useState } from 'react';
import { pick } from '@/lib/i18n';
import { KINDS, hostOf } from '@/lib/websites';

// The boot screen on the way into /web: a few terminal lines, then it wipes
// away (all CSS, ~1s). A click or key skips it; reduced motion never sees it.
function Boot({ count, lang }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const skip = () => el.classList.add('is-out');
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('pointerdown', skip, { once: true });
    return () => {
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);
  const lines = [
    ['$', 'keda run --mode web'],
    ['✓', 'brand identity loaded'],
    ['✓', 'compiling pages'],
    ['✓', `${count} ${count === 1 ? 'site' : 'sites'} online`],
  ];
  return (
    <div className="wb-boot" ref={ref} aria-hidden="true" dir="ltr">
      <div className="wb-boot-in">
        {lines.map(([mark, txt], i) => (
          <p key={txt} style={{ '--i': i }}><b className={mark === '$' ? 'pr' : 'ok'}>{mark}</b> {txt}</p>
        ))}
        <p className="wb-boot-last" style={{ '--i': lines.length }}>{lang === 'ar' ? '> أهلاً بيك' : '> welcome'}<span className="wb-caret" /></p>
      </div>
    </div>
  );
}

function Screen({ site, name }) {
  if (site.image) {
    return (
      <div className="wb-shot">
        <img {...imgProps(site.image, '(max-width:900px) 92vw, 600px')} alt={name} loading="lazy" draggable={false} />
      </div>
    );
  }
  // no screenshot yet: a little source view of the site instead
  return (
    <div className="wb-shot wb-shot-code" dir="ltr" aria-hidden="true">
      <p><span className="p">&lt;</span><span className="k">html</span> <span className="key">lang</span><span className="p">=</span><span className="s">&quot;ar&quot;</span><span className="p">&gt;</span></p>
      <p>  <span className="p">&lt;</span><span className="k">title</span><span className="p">&gt;</span>{name}<span className="p">&lt;/</span><span className="k">title</span><span className="p">&gt;</span></p>
      <p>  <span className="p">&lt;</span><span className="k">main</span> <span className="key">class</span><span className="p">=</span><span className="s">&quot;keda-made&quot;</span><span className="p">&gt;</span></p>
      <p>    <span className="c">{`// ${hostOf(site.url) || 'coming soon'}`}</span></p>
      <p>  <span className="p">&lt;/</span><span className="k">main</span><span className="p">&gt;</span></p>
      <p><span className="p">&lt;/</span><span className="k">html</span><span className="p">&gt;</span></p>
    </div>
  );
}

export default function WebShowcase({ items, lang }) {
  const ar = lang === 'ar';
  const kinds = Object.keys(KINDS).filter((k) => items.some((s) => s.kind === k));
  const [kind, setKind] = useState('all');
  const shown = kind === 'all' ? items : items.filter((s) => s.kind === kind);

  return (
    <section className="sec wb-sites" id="sites">
      <Boot count={items.length} lang={lang} />
      <div className="wrap">
        {kinds.length > 1 ? (
          <div className="wb-tabs rv" role="tablist" aria-label={ar ? 'نوع المشروع' : 'Project type'}>
            {['all', ...kinds].map((k) => (
              <button type="button" role="tab" key={k} aria-selected={kind === k} className={kind === k ? 'is-on' : ''} onClick={() => setKind(k)}>
                <i aria-hidden="true" />{k === 'all' ? (ar ? 'الكل' : 'all') : pick(KINDS[k], lang)}
                <small>{k === 'all' ? items.length : items.filter((s) => s.kind === k).length}</small>
              </button>
            ))}
          </div>
        ) : null}

        {shown.length ? (
          <div className="wb-grid">
            {shown.map((site, i) => {
              const name = pick(site.name, lang) || hostOf(site.url) || site.client;
              const host = hostOf(site.url);
              return (
                <article className="wb-card rv" key={site.id} style={{ '--d': `${(i % 2) * 0.08}s` }}>
                  <div className="wb-win">
                    <div className="wb-bar" dir="ltr">
                      <span className="wb-dots" aria-hidden="true"><i /><i /><i /></span>
                      <span className="wb-url"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v6.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>{host || '—'}</span>
                    </div>
                    {site.url ? (
                      <a className="wb-screen" href={site.url} target="_blank" rel="noopener noreferrer" data-track={`site:${site.id}`} aria-label={`${ar ? 'افتح' : 'Open'} ${name}`}>
                        <Screen site={site} name={name} />
                        <span className="wb-open" aria-hidden="true">{ar ? 'افتح الموقع ↗' : 'Open live ↗'}</span>
                      </a>
                    ) : <div className="wb-screen"><Screen site={site} name={name} /></div>}
                  </div>
                  <div className="wb-meta">
                    <span className="wb-idx" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                    <div className="wb-info">
                      <div className="wb-tags">
                        <span className="wb-kind">{pick(KINDS[site.kind], lang)}</span>
                        {site.year ? <span className="wb-year">{site.year}</span> : null}
                      </div>
                      <h3 className="d">{name}</h3>
                      {site.client ? <p className="wb-client">{ar ? 'لـ ' : 'for '}{site.client}</p> : null}
                      {pick(site.desc, lang) ? <p className="wb-desc">{pick(site.desc, lang)}</p> : null}
                      {site.stack.length ? (
                        <ul className="wb-stack" dir="ltr">
                          {site.stack.map((s) => <li key={s}>{s}</li>)}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="wb-term wb-empty rv" dir="ltr">
            <div className="wb-term-bar" aria-hidden="true"><i /><i /><i /><span>~/sites</span></div>
            <div className="wb-term-body">
              <p><b>$</b> ls ./sites</p>
              <p className="c">{ar ? '// المواقع هتنزل هنا قريب' : '// new launches landing here soon'}<span className="wb-caret" /></p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
