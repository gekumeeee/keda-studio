'use client';

import { useEffect, useRef, useState } from 'react';
import { loadPuppet } from './KedaCrew';
import { perform } from './kedaMoves';

// The KEDA mark, finished by the characters: its last letter (the "ه") is a
// piece of its own in the artwork, so one of them pushes it in from the edge
// while another balances on the tip of the mark and the strict one waits with
// folded arms. It clicks into its exact place and they celebrate. The button
// takes it apart again.
//
// The shapes are public/brand/keda-logomark-black.svg as drawn: REST is
// everything but the last letter, LAST is that letter. The stage is measured
// in its own units (400 wide), so it scales as one picture; the letter's
// travel is in site.css (.abw).
const REST = [
  'M87.63,70.48c-.47-.28-1.03-.18-1.42.23-.41-.47-1.04-.51-1.51-.11-.04-.09-.09-.22-.15-.21h-.6s0,2.42,0,2.42c.27.04.48.05.75.02v-1.4c0-.28.18-.48.44-.5.19-.02.48.12.48.37l.02,1.53h.73s0-1.39,0-1.39c0-.26.16-.44.36-.48.22-.05.55.02.56.31l.02,1.57h.71s-.01-1.6-.01-1.6c0-.29-.12-.59-.38-.74Z',
  'M82.92,72.07l-.03-1.13.61-.03v-.51s-.61,0-.61,0v-.62s-.7.01-.7.01l-.04.6-.33.02c-.03.19-.02.35,0,.52.15-.01.25-.03.35-.01v1.2c.01.33.22.58.54.67.3.08.62.06.91-.04.02-.2.02-.36-.1-.55-.23.13-.6.09-.61-.13Z',
  'M97.69,6.06c0-1.29-.67-2.64-1.82-3.28l-4.13-2.28c-1.46-.81-3.17-.63-4.44.44l-4.34,3.67-18.89,16.02-1.86,1.56c-2.15,1.8-3.03,3.97-3.02,6.79v8.72c.01.88.32,1.7.89,2.32.4.44.89.71,1.38,1.02,1.02.64,2.21.85,3.37.57.64-.15,1.11-.49,1.73-.8l-.88.97c-.68,1.03-.54,2.29.36,3.16l1.82,1.57,3.83,3.23-8.41,7.22-.07-6.59c-.01-1.29-.46-2.48-1.36-3.39-.54-.47-1.1-.85-1.74-1.2l-3.37-1.83c-.83-.45-1.71-.68-2.63-.55-1.12.16-2.03.6-2.88,1.34l-10.36,8.89-13.5,11.61-2.04,1.78c-1.61,1.4-2.32,3.56-2.32,5.68v3.83c0,.66.11,1.23.29,1.81.36,1.17,1.19,2.02,2.26,2.62l3.94,2.17c1.65.91,3.67.8,5.11-.44l8.36-7.22,6.19-5.36c.04-.13.18-.04.08.05l.06,4.72c.09,1.33.71,2.46,1.73,3.26l1.76,1.12,3.62,2.1c1.19.69,2.5.83,3.83.49,1.07-.28,1.96-.82,2.79-1.55l4.51-3.95,17.34-15.04c.92-.79,1.74-1.57,2.29-2.66.52-1.02.85-2.09.85-3.29v-14.05c.01-1.41-.32-2.77-1.06-3.94-.32-.51-.77-.86-1.19-1.28l-4.24-4.21c-.85-.84-1.92-1.27-3.13-.89-.08.02-.14-.1,0-.12l12.35-10.49,3.94-3.34c1.85-1.58,3.08-3.78,3.06-6.26l-.03-4.71ZM78.67,32.91c.48-.41,1.02-.34,1.46.09l4.98,4.88c.8,1.37,1.16,2.89,1.16,4.5v12.65c0,.93-.21,1.79-.59,2.6-.5,1.07-1.3,1.81-2.18,2.57l-13.17,11.42-8.55,7.44c-1.47,1.28-3.23,1.69-4.73.54-.69-.53-1.21-1.45-1.21-2.46l-.02-14.93-4.49,3.88-4.39,3.75-9.75,8.37-3.55,3.05c-1.02.87-2.72.97-3.5-.08-.37-.5-.53-1.17-.53-1.8v-4.58c0-1.57.63-3.14,1.8-4.14l4.66-4.01,8.06-7,12.78-11c.92-.79,2.53-1.29,3.39-.62.54.42,1.05,1.12,1.05,1.86l.02,17.56,5.73-4.9,11.69-10.09c.47-.4.6-1.03.56-1.57-.05-.61-.39-1.02-.87-1.41l-5.32-4.39c-.44-.36-.84-.75-1.39-.88l-1.55-.39-2.92-.67c-.1-.02-.22-.08-.24-.15-.03-.08.02-.21.09-.27l1.46-1.35,7.56-6.36,2.49-2.11ZM93.49,15.74l-26.22,22.28-1.55,1.28v-8.55c.11-1.65.78-3.15,1.91-4.36l11.35-9.7,13.95-11.9c.46-.4,1.07-.59,1.63-.48.8.15,1.25.85,1.38,1.63v5.31c-.13,1.82-1.08,3.34-2.45,4.5Z',
];
const LAST = [
  'M29.94,61.39c1.25-1.33,2.03-3.03,2.03-4.89l.02-14.85c0-1.51-.78-2.86-2.09-3.57l-4.28-2.32c-.95-.51-2.15-.28-3.05.25l-1.35,1.01-9.72,8.27-8.46,7.2c-1.84,1.43-3.01,3.53-3.02,5.9L0,72.1c0,1.85.31,3.53,1.99,4.43l2.64,1.42,1.89,1.01c.72.3,1.49.49,2.23.29.57-.15,1.13-.41,1.6-.81l12.98-11.26,6.62-5.79ZM11.67,75.04l-2.49,2.15c-.45.39-1.01.5-1.58.31-.46-.15-.84-.61-.97-1.16-.11-.49-.08-.92-.08-1.44v-13.22c.02-1.95.55-3.84,2.03-5.12l1.94-1.68,12.21-10.44,4.17-3.57,1.11-.84c.4-.3,1.03-.36,1.47-.08.5.32.7.89.7,1.48l.04,14.26c0,1.6-.21,3.27-1.46,4.38l-4.26,3.79-5.1,4.43-7.73,6.72Z',
  'M23.52,49.89c-.25-.12-.51-.06-.74.14l-10.15,8.68c-.65.56-1.15,1.27-1.15,2.13v4.13c0,.25.16.49.33.58.18.1.43.16.66-.04l10.33-8.8c.65-.56,1.1-1.2,1.1-2.08v-4.12c-.01-.29-.17-.53-.37-.63Z',
];
const CAST = [
  { id: 'pink', cls: 'pusher' },
  { id: 'white', cls: 'surfer' },
  { id: 'blue', cls: 'judge' },
];
const VIEW = '30 165 590 540';
const ROLL = 2600;

export default function AboutWord({ copy, children }) {
  const root = useRef(null);
  const again = useRef(null);
  const [state, setState] = useState('away'); // away, push, keda, back

  useEffect(() => {
    let gone = false;
    let io;
    let timers = [];
    let started = false;
    let puppets = [];
    let raf = 0;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = root.current;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const ac = new AbortController();

    const begin = () => loadPuppet().then(() => {
      if (gone) return;
      puppets = [...el.querySelectorAll('.abw-c svg')].map((svg, i) => new window.KedaCharacter(svg, { mood: CAST[i].id, viewBox: VIEW }));
      const [pusher, surfer, judge] = puppets.map((p) => perform(p, calm));
      const letter = el.querySelector('.abw-ha');
      el.classList.add('in');

      const done = () => {
        setState('keda');
        pusher.settle('idle');
        surfer.settle('balance');
        judge.settle('idle');
        if (calm) {
          pusher.play('cheese');
          judge.play('thumb');
          return;
        }
        el.querySelector('.abw-word').animate(
          [{ transform: 'none' }, { transform: 'scale(1.03,.93)' }, { transform: 'scale(.985,1.04)' }, { transform: 'none' }],
          { duration: 520, easing: 'ease-out' },
        );
        pusher.play('jump', 1700);
        surfer.play('clap', 2000);
        judge.play('thumb', 3200);
        const fidget = () => {
          const [who, move, ms] = [[pusher, 'dance', 2300], [judge, 'strict', 2600], [surfer, 'wave', 1900], [pusher, 'stretch', 2200], [judge, 'clap', 1600], [pusher, 'wave', 1800]][Math.floor(Math.random() * 6)];
          who.play(move, ms);
          later(fidget, 3400);
        };
        later(fidget, 4200);
      };
      const push = () => {
        setState('push');
        pusher.settle('push');
        surfer.settle('balance');
        judge.settle('strict');
        later(done, ROLL);
      };
      const away = () => {
        timers.forEach(clearTimeout);
        timers = [];
        setState('back');
        pusher.settle('whoa');
        judge.settle('shrug');
        surfer.settle('shrug');
        later(push, 1500);
      };
      again.current = () => {
        if (calm || el.dataset.state !== 'keda') return;
        away();
      };

      if (calm) {
        done();
        return;
      }
      judge.settle('strict');
      surfer.settle('balance');
      pusher.settle('push');
      const seen = new IntersectionObserver(([e]) => {
        puppets.forEach((p) => (p.paused = !e.isIntersecting));
        if (!started && e.intersectionRatio > 0.6) {
          started = true;
          later(push, 250);
        }
      }, { threshold: [0, 0.65] });
      io = seen;
      seen.observe(el.querySelector('.abw-stage'));

      // eyes: on the letter while it rolls, on the pointer afterwards
      let at = null;
      const look = () => {
        raf = 0;
        if (gone) return;
        const rolling = el.dataset.state !== 'keda';
        if (rolling) {
          const r = letter.getBoundingClientRect();
          puppets.forEach((p) => p.lookAt(r.left + r.width / 2, r.top + r.height / 2));
        } else puppets.forEach((p) => (at ? p.lookAt(at[0], at[1]) : p.lookAt(null)));
      };
      const queue = () => {
        if (!raf) raf = requestAnimationFrame(look);
      };
      const watch = setInterval(() => !puppets[0].paused && queue(), 160);
      ac.signal.addEventListener('abort', () => clearInterval(watch));
      document.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') at = [e.clientX, e.clientY];
      }, { passive: true, signal: ac.signal });
    }).catch(() => {
      // no characters: the word still has to read right
      if (!gone) setState('keda');
    });

    const idle = window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 400);
    return () => {
      gone = true;
      if (window.cancelIdleCallback) cancelIdleCallback(idle);
      else clearTimeout(idle);
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      ac.abort();
      io?.disconnect();
      puppets.forEach((p) => p.destroy());
    };
  }, []);

  return (
    <div className="abw" ref={root} data-state={state}>
      <div className="abw-stage" aria-hidden="true">
        <svg className="abw-word" viewBox="0 0 400 186">
          <g transform="translate(126.7 56.4) scale(1.5)">{REST.map((d) => <path key={d} d={d} />)}</g>
          <g className="abw-ha" onClick={() => again.current?.()}>
            <g transform="translate(126.7 56.4) scale(1.5)">
              {LAST.map((d) => <path key={d} d={d} />)}
              <rect x="0" y="41" width="32" height="39" fill="none" pointerEvents="all" />
            </g>
          </g>
        </svg>
        {CAST.map((c) => <div key={c.id} className={`abw-c ${c.cls}`}><svg /></div>)}
      </div>
      <div className="abw-line">
        {children}
        <button type="button" className="abw-again" onClick={() => again.current?.()} aria-disabled={state !== 'keda'}>{copy}</button>
      </div>
    </div>
  );
}
