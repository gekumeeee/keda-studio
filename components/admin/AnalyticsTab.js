'use client';

import { useEffect, useMemo, useState } from 'react';

// Site analytics (lib/analytics.js): visits, unique visitors, where they come
// from, what they use, which pages they open and what they click. All drawn
// with plain HTML/CSS — no chart library.

const RANGES = [
  { n: 1, label: 'Today' },
  { n: 7, label: '7 days' },
  { n: 30, label: '30 days' },
  { n: 365, label: 'Year' },
];

const LOOKS = [
  { c: 'var(--acid)', fg: 'var(--ink)', face: '05', r: '-10deg' },
  { c: 'var(--violet)', fg: 'var(--paper)', face: '08', r: '14deg' },
  { c: 'var(--aqua)', fg: 'var(--ink)', face: '02', r: '-12deg' },
  { c: 'var(--magenta)', fg: 'var(--ink)', face: '07', r: '14deg' },
];

const PAGE_NAMES = { '/': 'Home', '/portfolio': 'Portfolio', '/about': 'About', '/contact': 'Contact', '/price': 'Prices', '/web': 'Websites', '/other': 'Other links' };
const DEVICE_NAMES = { mobile: 'Mobile', desktop: 'Computer', tablet: 'Tablet' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const fmt = (n) => Number(n || 0).toLocaleString('en-US');
let regionNames;
function countryName(code) {
  if (code === 'XX') return 'Unknown';
  try {
    regionNames ||= new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code) || code;
  } catch {
    return code;
  }
}
function Flag({ code }) {
  if (!/^[A-Z]{2}$/.test(code) || code === 'XX') return <span className="an-flag an-flag-x">?</span>;
  return <img className="an-flag" src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`} alt="" width="20" height="15" loading="lazy" />;
}
function eventName(key) {
  const [kind, detail] = key.split(':');
  if (kind === 'book') return `Book package · ${detail}`;
  if (kind === 'whatsapp') {
    const where = { price: 'price page button', build: 'build your package', float: 'fixed button', hero: 'home page button' }[detail];
    return where ? `WhatsApp · ${where}` : 'WhatsApp button';
  }
  if (kind === 'form') return 'Contact form sent';
  if (kind === 'teachers') return 'Teachers section · packages';
  if (kind === 'site') return `Opened a site · ${detail}`;
  if (kind === 'web') return 'Web page · start project';
  if (kind === 'call') return 'Phone call';
  if (kind === 'email') return 'Email';
  return key;
}

function List({ title, rows, total, render, empty = 'Nothing yet', color }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, 6);
  const max = rows[0]?.count || 1;
  return (
    <div className="panel an-list" style={{ '--c': color }}>
      <div className="panel-head"><h3>{title}</h3></div>
      {rows.length ? (
        <ul>
          {shown.map((r) => (
            <li key={r.key}>
              <div className="an-row">
                <span className="an-name">{render ? render(r) : r.key}</span>
                <b>{fmt(r.count)}</b>
                <em>{total ? Math.round((r.count / total) * 100) : 0}%</em>
              </div>
              <i className="an-bar"><span style={{ width: `${Math.max(2, (r.count / max) * 100)}%` }} /></i>
            </li>
          ))}
        </ul>
      ) : <p className="an-empty">{empty}</p>}
      {rows.length > 6 ? (
        <button type="button" className="an-more" onClick={() => setAll((v) => !v)}>
          {all ? 'Show less' : `Show all (${rows.length})`}
        </button>
      ) : null}
    </div>
  );
}

function Chart({ data }) {
  const bars = useMemo(() => {
    if (!data) return [];
    if (data.range === 1) {
      return data.hours.map((v, h) => ({ key: h, v, label: `${String(h).padStart(2, '0')}:00`, tip: `${String(h).padStart(2, '0')}:00 — ${fmt(v)} visits` }));
    }
    if (data.range === 365) {
      const months = new Map();
      data.series.forEach((d) => {
        const k = d.day.slice(0, 7);
        months.set(k, (months.get(k) || 0) + d.visits);
      });
      return [...months].slice(-12).map(([k, v]) => {
        const label = `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(2, 4)}`;
        return { key: k, v, label, tip: `${label} — ${fmt(v)} visits` };
      });
    }
    return data.series.map((d) => {
      const label = `${d.day.slice(8)}/${d.day.slice(5, 7)}`;
      return { key: d.day, v: d.visits, label, tip: `${label} — ${fmt(d.visits)} visits · ${fmt(d.views)} page views` };
    });
  }, [data]);
  const peak = Math.max(0, ...bars.map((b) => b.v));
  const max = Math.max(1, peak);
  const title = data?.range === 1 ? 'Visits by hour (Cairo)' : data?.range === 365 ? 'Visits by month' : 'Visits day by day';
  return (
    <div className="panel an-chart">
      <div className="panel-head"><h3>{title}</h3><span className="an-max">peak {fmt(peak)}</span></div>
      <div className="an-bars" style={{ '--n': bars.length }}>
        {bars.map((b, i) => (
          <div className={`an-col${i === bars.length - 1 ? ' is-last' : ''}`} key={b.key} title={b.tip}>
            <span style={{ height: `${b.v ? Math.max(3, (b.v / max) * 100) : 0}%` }} />
          </div>
        ))}
      </div>
      <div className="an-axis">
        <span>{bars[0]?.label}</span>
        {bars.length > 2 ? <span>{bars[Math.floor(bars.length / 2)]?.label}</span> : null}
        <span>{bars[bars.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export default function AnalyticsTab() {
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    fetch(`/api/analytics?range=${range}`, { cache: 'no-store' })
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!live) return;
        if (!r.ok) throw new Error(json.error || 'Couldn’t load the analytics.');
        setData(json);
        setError('');
      })
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [range, tick]);

  function pick(n) {
    if (n === range) return;
    setLoading(true);
    setRange(n);
  }

  if (data?.mode === 'off') {
    return (
      <div className="panel an-off">
        <h3>Analytics isn’t connected yet</h3>
        <p>Connect a free Upstash Redis database to the Vercel project (Storage → Create Database → Upstash for Redis), then redeploy. Visits start counting from then.</p>
      </div>
    );
  }

  const clicks = (data?.events || []).reduce((s, e) => s + e.count, 0);
  const cards = data ? [
    { label: 'Visits', value: fmt(data.visits), delta: `${fmt(data.views)} page views` },
    { label: 'Unique visitors', value: fmt(data.unique), delta: data.visits ? `${(data.views / Math.max(1, data.visits)).toFixed(1)} pages a visit` : '—' },
    { label: 'Today', value: fmt(data.todayVisits), delta: 'visits so far (Cairo)' },
    { label: 'Contact clicks', value: fmt(clicks), delta: 'WhatsApp, calls and bookings' },
  ] : [];

  return (
    <div className={`an${loading ? ' is-loading' : ''}`}>
      <div className="an-top">
        <div className="lang-seg an-seg" role="tablist" aria-label="Period">
          {RANGES.map((r) => (
            <button type="button" key={r.n} role="tab" aria-selected={range === r.n} className={range === r.n ? 'active' : ''} onClick={() => pick(r.n)}>{r.label}</button>
          ))}
        </div>
        {data?.mode === 'memory' ? <span className="an-note">Local test mode — counts reset when the dev server restarts</span> : null}
        <button type="button" className="panel-head-link" onClick={() => { setLoading(true); setTick((t) => t + 1); }}>↻ Refresh</button>
      </div>

      {error ? <div className="panel an-off"><p>{error}</p></div> : null}

      {data ? (
        <>
          <div className="stat-grid">
            {cards.map((c, i) => {
              const look = LOOKS[i];
              return (
                <div className="stat-card" key={c.label} style={{ '--c': look.c, '--sc': look.fg }}>
                  <img src={`/blocks/block-${look.face}.svg`} alt="" style={{ '--r': look.r }} />
                  <div className="label">{c.label}</div>
                  <div className="value">{c.value}</div>
                  <div className="delta">{c.delta}</div>
                </div>
              );
            })}
          </div>

          <div className="an-grid an-grid-main">
            <Chart data={data} />
            <List title="Countries" color="var(--acid)" rows={data.countries} total={data.visits}
              render={(r) => <><Flag code={r.key} />{countryName(r.key)}</>} />
          </div>

          <div className="an-grid">
            <List title="Cities" color="var(--aqua)" rows={data.cities} total={data.visits}
              render={(r) => { const [city, cc] = r.key.split('|'); return <><Flag code={cc} />{city}</>; }} />
            <List title="Sources" color="var(--magenta)" rows={data.sources} total={data.visits}
              render={(r) => r.key || 'Direct / typed in'} />
            <List title="Pages" color="var(--violet)" rows={data.pages} total={data.views}
              render={(r) => <>{PAGE_NAMES[r.key] || r.key}<small>{PAGE_NAMES[r.key] ? r.key : ''}</small></>} />
            <List title="Contact clicks" color="var(--tangerine)" rows={data.events} total={clicks}
              render={(r) => eventName(r.key)} empty="No WhatsApp or booking clicks yet" />
            <List title="Devices" color="var(--acid)" rows={data.devices} total={data.visits}
              render={(r) => DEVICE_NAMES[r.key] || r.key} />
            <List title="Browsers" color="var(--cobalt)" rows={data.browsers} total={data.visits} />
            <List title="Operating systems" color="var(--aqua)" rows={data.os} total={data.visits} />
          </div>
          <p className="an-foot">No cookies and no IP addresses are stored. Admin users, bots and link previews aren’t counted.</p>
        </>
      ) : !error ? <div className="panel an-off"><p>Loading…</p></div> : null}
    </div>
  );
}
