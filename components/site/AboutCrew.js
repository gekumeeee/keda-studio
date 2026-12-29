'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { loadPuppet } from './KedaCrew';
import { perform } from './kedaMoves';

// "Who are we?", answered by the characters themselves: the whole crew stands
// on the strip under the title. Pointing at one (or tapping, or tabbing to
// it) makes it introduce its job, turns the others' heads its way and takes
// the page into its colour. The photo button plays out what the word means:
// not keda, still not keda, then everyone falls into place.
//
// x: the middle of each one along the strip, wide screens then phones, where
// they stand in two rows. off: where each drifts in the two bad takes
// [x %, y %, degrees].
const CREW = [
  { id: 'lime', x: 8.5, m: 18, job: 'draw', mess: ['dance', 'shrug'], off: [[6, -4, -16], [-5, 3, 11]] },
  { id: 'blue', x: 25, m: 23, back: true, job: 'strict', mess: ['strict', 'shrug'], off: [[0, 0, 3], [0, 0, -3]] },
  { id: 'pink', x: 41.7, m: 50, job: 'likes', mess: ['whoa', 'clap'], off: [[-16, 5, 14], [12, -16, -20]] },
  { id: 'duo', x: 58.3, m: 77, back: true, job: 'frame', mess: ['jump', 'dance'], off: [[14, -20, -12], [-14, 6, 18]] },
  { id: 'orange', x: 75, m: 82, job: 'march', mess: ['wave', 'whoa'], off: [[-9, 7, 19], [10, -5, -9]] },
  { id: 'teal', x: 91.5, m: 50, back: true, job: 'type', mess: ['balance', 'jump'], off: [[-6, -9, -21], [-10, 5, 13]] },
];
const SHOT = { lime: 'thumb', blue: 'still', pink: 'cheese', duo: 'still', orange: 'thumb', teal: 'cheese' };
const FIDGETS = ['dance', 'wave', 'jump', 'stretch', 'clap', 'shrug', 'balance'];
const VIEW = '30 165 590 540';

export default function AboutCrew({ copy }) {
  const stage = useRef(null);
  const puppets = useRef([]);
  const acts = useRef([]);
  const timers = useRef([]);
  const busy = useRef(false);
  const [ready, setReady] = useState(false);
  const [who, setWho] = useState(null);
  const [take, setTake] = useState(null); // null, 0, 1 (bad takes), 2 (keda)

  // where everyone looks: at the one talking, otherwise at the pointer
  const aim = useCallback((i, at) => {
    puppets.current.forEach((p, k) => {
      if (i != null && k !== i) {
        const r = puppets.current[i].svg.getBoundingClientRect();
        p.lookAt(r.left + r.width / 2, r.top + r.height * 0.35);
      } else if (at) p.lookAt(at[0], at[1]);
      else p.lookAt(null);
    });
  }, []);

  useEffect(() => {
    let gone = false;
    let io;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = stage.current;
    const pending = timers.current;
    const begin = () => loadPuppet().then(() => {
      if (gone) return;
      puppets.current = [...el.querySelectorAll('svg')].map((svg, i) => (
        new window.KedaCharacter(svg, { mood: CREW[i].id, viewBox: VIEW })
      ));
      acts.current = puppets.current.map((p) => perform(p, calm));
      if (!calm) {
        io = new IntersectionObserver(([e]) => puppets.current.forEach((p) => (p.paused = !e.isIntersecting)));
        io.observe(el);
      }
      setReady(true);
      // a wave runs down the line once they are all up
      if (!calm) acts.current.forEach((a, i) => pending.push(setTimeout(() => a.move === 'idle' && a.play('jump', 850), 1300 + i * 130)));
    }).catch(() => {});
    const idle = window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 300);
    return () => {
      gone = true;
      if (window.cancelIdleCallback) cancelIdleCallback(idle);
      else clearTimeout(idle);
      pending.forEach(clearTimeout);
      busy.current = false;
      io?.disconnect();
      puppets.current.forEach((p) => p.destroy());
      puppets.current = [];
    };
  }, []);

  // poses, and the page's colour
  useEffect(() => {
    if (!ready) return undefined;
    acts.current.forEach((a, i) => {
      const { id, job, mess } = CREW[i];
      a.settle(take === 2 ? SHOT[id] : take != null ? mess[take] : who === i ? job : 'idle');
    });
    const main = stage.current.closest('main');
    if (who != null) main.dataset.who = CREW[who].id;
    else delete main.dataset.who;
    return undefined;
  }, [ready, who, take]);

  useEffect(() => {
    if (!ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    let at = null;
    const look = () => {
      raf = 0;
      if (!busy.current) aim(who, at);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(look);
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      at = [e.clientX, e.clientY];
      queue();
    };
    const leave = () => {
      at = null;
      queue();
    };
    queue();
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [ready, who, aim]);

  // left alone, someone always finds something to do
  useEffect(() => {
    if (!ready || who != null || take != null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let last = -1;
    const id = setInterval(() => {
      let i = Math.floor(Math.random() * CREW.length);
      if (i === last) i = (i + 1) % CREW.length;
      last = i;
      acts.current[i]?.play(FIDGETS[Math.floor(Math.random() * FIDGETS.length)], 1700);
    }, 2100);
    return () => clearInterval(id);
  }, [ready, who, take]);

  const pick = (i) => {
    if (!busy.current && ready) setWho(i);
  };
  // a click on the one already talking: a full backflip
  const poke = (i) => {
    if (busy.current || !ready) return;
    if (who !== i) {
      setWho(i);
      return;
    }
    const svg = puppets.current[i].svg;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || svg.getAnimations().some((a) => a.id === 'flip')) return;
    const flip = svg.animate(
      [{ transform: 'none' }, { transform: 'translateY(6%) scale(1.06,.9)', offset: 0.16 }, { transform: 'translateY(-34%) rotate(-190deg)', offset: 0.52 }, { transform: 'translateY(0) rotate(-360deg)', offset: 0.84 }, { transform: 'translateY(4%) rotate(-360deg) scale(1.05,.93)', offset: 0.92 }, { transform: 'rotate(-360deg)' }],
      { duration: 950, easing: 'ease-in-out' },
    );
    flip.id = 'flip';
  };

  const shoot = () => {
    if (busy.current || !ready) return;
    busy.current = true;
    setWho(null);
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    const scatter = () => {
      const r = stage.current.getBoundingClientRect();
      puppets.current.forEach((p, i) => {
        // the strict one watches the mess; the rest look anywhere but here
        if (CREW[i].id === 'blue') p.lookAt(r.right, r.top + r.height / 2);
        else p.lookAt(r.left + Math.random() * r.width, r.top + (Math.random() * 3 - 1) * r.height);
      });
    };
    const keda = () => {
      setTake(2);
      puppets.current.forEach((p) => p.lookAt(null));
      later(() => {
        setTake(null);
        busy.current = false;
        if (!puppets.current[0]?.paused) acts.current.forEach((a, i) => later(() => a.move === 'idle' && a.play('jump', 850), 60 + i * 130));
      }, 2800);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      keda();
      return;
    }
    setTake(0);
    scatter();
    later(() => {
      setTake(1);
      scatter();
    }, 1250);
    later(keda, 2500);
  };

  const small = who != null ? CREW[who] : null;
  const talker = take === 0 || take === 1 ? CREW[1] : small;
  const tail = talker ? { '--at': `${talker.x}%`, '--tm': `${talker.m}%` } : undefined;
  const person = who != null ? copy.crew[CREW[who].id] : null;

  return (
    <div className={`acr${ready ? ' in' : ''}${take != null ? ` t${take}` : ''}`}>
      <button type="button" className="btn btn-acid acr-shoot" onClick={shoot} aria-disabled={take != null}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7.5h3.4L9 5h6l1.6 2.5H20a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z" />
          <circle cx="12" cy="13" r="3.6" />
        </svg>
        <span>{copy.shoot}</span>
      </button>
      <div className="acr-stage" ref={stage} onPointerLeave={(e) => e.pointerType === 'mouse' && pick(null)}>
        <div className={`acr-say${talker ? ' tail' : ''}${take != null ? ' short' : ''}`} style={tail} aria-hidden="true">
          <p key={`${who}-${take}`} className={take === 2 ? 'big' : undefined}>
            {take != null ? <b>{copy.takes[take]}</b> : person ? <><b>{person[0]}</b><span>{person[1]}</span></> : <span>{copy.hint}</span>}
          </p>
        </div>
        <div className="acr-row">
          {CREW.map((c, i) => {
            const o = take === 0 || take === 1 ? c.off[take] : [0, 0, 0];
            return (
              <button
                type="button"
                key={c.id}
                className={`acr-one${c.back ? ' back' : ''}${who === i ? ' on' : ''}`}
                style={{ '--x': c.x, '--m': c.m, '--i': i, '--ox': `${o[0]}%`, '--oy': `${o[1]}%`, '--or': `${o[2]}deg` }}
                aria-label={`${copy.crew[c.id][0]}: ${copy.crew[c.id][1]}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && pick(i)}
                onBlur={() => pick(null)}
                onClick={() => poke(i)}
              >
                <span><svg /></span>
              </button>
            );
          })}
        </div>
        <i className="acr-finder" aria-hidden="true" />
        <i className="acr-flash" aria-hidden="true" />
      </div>
    </div>
  );
}
