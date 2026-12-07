'use client';

import { useEffect, useState } from 'react';
import ImageUpload from './ImageUpload';
import { KINDS, hostOf } from '@/lib/websites';

// The /web page: the sites and platforms KEDA built. Each one is a card with
// its link, a screenshot, what it is and what it was built with; the page
// intro is at the bottom. Saved together with the save bar (PUT /api/websites).

const blank = () => ({
  id: `site-${Date.now().toString(36)}`,
  name: { en: '', ar: '' },
  client: '',
  url: '',
  image: '',
  kind: 'website',
  stack: [],
  year: String(new Date().getFullYear()),
  desc: { en: '', ar: '' },
  live: true,
});

function Bi({ label, value, onChange, area, max }) {
  const Tag = area ? 'textarea' : 'input';
  return (
    <div className="field ws-bi">
      <label>{label}</label>
      <div className="ws-bi-row">
        <Tag value={value?.en || ''} onChange={(e) => onChange({ ...value, en: e.target.value })} placeholder="English" maxLength={max} rows={area ? 3 : undefined} />
        <Tag value={value?.ar || ''} onChange={(e) => onChange({ ...value, ar: e.target.value })} placeholder="عربي" dir="rtl" maxLength={max} rows={area ? 3 : undefined} />
      </div>
    </div>
  );
}

export default function WebsitesTab() {
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/websites')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => { if (!cancelled) { setData(d); setSaved(JSON.stringify(d)); } })
      .catch(() => { if (!cancelled) setError('The websites couldn’t be loaded — refresh to try again.'); });
    return () => { cancelled = true; };
  }, []);

  const dirty = data !== null && JSON.stringify(data) !== saved;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (error) return <section className="tab-panel active"><div className="panel"><div className="empty">{error}</div></div></section>;
  if (!data) return <section className="tab-panel active"><div className="panel"><div className="empty">Loading…</div></div></section>;

  const setItem = (i, patch) => setData((d) => ({ ...d, items: d.items.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
  const setIntro = (key, v) => setData((d) => ({ ...d, intro: { ...d.intro, [key]: v } }));
  const move = (i, dir) => setData((d) => { const a = [...d.items]; [a[i + dir], a[i]] = [a[i], a[i + dir]]; return { ...d, items: a }; });
  const remove = (i) => {
    const name = data.items[i].name.en || data.items[i].name.ar || hostOf(data.items[i].url) || 'this site';
    if (confirm(`Remove ${name} from the web page? (It's only gone once you save.)`)) setData((d) => ({ ...d, items: d.items.filter((_, k) => k !== i) }));
  };
  const add = () => setData((d) => ({ ...d, items: [blank(), ...d.items] }));

  async function save(e) {
    e?.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/websites', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(res.status === 401 ? 'you’ve been signed out. Sign in again and retry' : out.error || 'try again');
      setData(out);
      setSaved(JSON.stringify(out));
      setFlash(true);
      setTimeout(() => setFlash(false), 2500);
    } catch (err) {
      alert(`Saving failed — ${err.message}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="tab-panel active ws">
      <form id="websites-form" onSubmit={save}>
        <div className="ws-top">
          <p className="ws-hint">Every site here shows on <b>/web</b> in a browser frame that opens the real link. No screenshot? It shows a little code view instead.</p>
          <a className="panel-head-link" href="/web" target="_blank" rel="noopener">Open the page ↗</a>
          <button type="button" className="add-btn" onClick={add}>+ Add a site</button>
        </div>

        {data.items.length ? (
          <div className="ws-list">
            {data.items.map((s, i) => (
              <div className={`panel ws-card${s.live ? '' : ' is-hidden'}`} key={s.id}>
                <div className="ws-shot">
                  <div className="ws-bar"><i /><i /><i /><span>{hostOf(s.url) || 'no link yet'}</span></div>
                  <ImageUpload value={s.image} onChange={(v) => setItem(i, { image: v })} label="Upload screenshot" />
                  <p className="field-hint">A full-page screenshot works best — it scrolls on hover.</p>
                </div>
                <div className="ws-fields">
                  <div className="ws-tools">
                    <span className="ws-num">{String(i + 1).padStart(2, '0')}</span>
                    <label className="ws-live"><input type="checkbox" checked={s.live} onChange={(e) => setItem(i, { live: e.target.checked })} /> Show on site</label>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === data.items.length - 1} aria-label="Move down">↓</button>
                    <button type="button" className="ws-del" onClick={() => remove(i)} aria-label="Remove">✕</button>
                  </div>
                  <Bi label="Name" value={s.name} onChange={(v) => setItem(i, { name: v })} max={80} />
                  <div className="field-row">
                    <div className="field">
                      <label>Link</label>
                      <input type="url" inputMode="url" value={s.url} onChange={(e) => setItem(i, { url: e.target.value })} placeholder="https://example.com" />
                    </div>
                    <div className="field">
                      <label>Client</label>
                      <input value={s.client} onChange={(e) => setItem(i, { client: e.target.value })} maxLength={80} placeholder="Brand name" />
                    </div>
                  </div>
                  <div className="field-row ws-row3">
                    <div className="field">
                      <label>Type</label>
                      <select value={s.kind} onChange={(e) => setItem(i, { kind: e.target.value })}>
                        {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v.en} — {v.ar}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <label>Year</label>
                      <input inputMode="numeric" value={s.year} onChange={(e) => setItem(i, { year: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
                    </div>
                    <div className="field">
                      <label>Built with (comma separated)</label>
                      <input
                        value={Array.isArray(s.stack) ? s.stack.join(', ') : s.stack}
                        onChange={(e) => setItem(i, { stack: e.target.value.split(',').map((x) => x.trimStart()) })}
                        placeholder="Next.js, Shopify, WordPress"
                      />
                    </div>
                  </div>
                  <Bi label="Short description" value={s.desc} onChange={(v) => setItem(i, { desc: v })} area max={300} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="panel"><div className="empty">No sites yet — “+ Add a site” to put the first one on the page.</div></div>
        )}

        <div className="panel ws-intro">
          <div className="panel-head"><h3>Page text</h3></div>
          <Bi label="Small line above the title" value={data.intro.eyebrow} onChange={(v) => setIntro('eyebrow', v)} max={80} />
          <Bi label="Title" value={data.intro.heading} onChange={(v) => setIntro('heading', v)} max={120} />
          <Bi label="Intro" value={data.intro.sub} onChange={(v) => setIntro('sub', v)} area max={400} />
          <Bi label="Closing line (above the button)" value={data.intro.cta} onChange={(v) => setIntro('cta', v)} max={160} />
        </div>

        <div className="settings-save-bar save-bar">
          <span>{flash ? 'Saved ✓ — the web page is updated' : dirty ? 'Unsaved changes' : 'Everything is saved'}</span>
          <button type="submit" className="add-btn" disabled={busy || !dirty}>{busy ? 'Saving…' : 'Save websites'}</button>
        </div>
      </form>
    </section>
  );
}
