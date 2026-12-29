'use client';

import { useEffect } from 'react';

// The KEDA characters, standing behind a piece of the page and holding its
// top edge. Each one is two layers around the thing it holds: the body goes
// behind it, cut off at the edge, and the gripping hands go in front. Both
// follow the element's own box, tilt included, so a card that lifts on hover
// takes its character along. Nothing here takes up space in the page.
//
// The puppet itself is public/keda-character.js, used exactly as delivered
// and loaded only once the page is up.

const SRC = '/keda-character.js';
const VIEW = { x: -60, y: 30, w: 764, h: 690 };
const MID = 323; // the body's centre, in the puppet's own units
const HAND_Y = 478; // where its hands hang when its arms are down
const EDGE = 'cubic-bezier(.22,1,.36,1)';
const CLICK_MOOD = { lime: 'teal', pink: 'purple', teal: 'lime', orange: 'pink', white: 'pink', blue: 'lime' };
// which hands stay on the edge in each pose
const GRIP = { idle: 'lr', wave: 'l', pointR: 'l', pointL: 'r', thumb: 'r' };

const shown = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetWidth);
const byLeft = (list) => list.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);

// at: how far along the edge, from the left (Arabic; mirrored in English
// unless `fixed`). edge: how much of the body shows, in puppet units.
// w: [min px, share of the window, max px].
const CREW = {
  home: (small) => small
    ? [{ find: () => byLeft(shown('.fan-card'))[0], layer: '.hero', mood: 'lime', at: 0.6, fixed: true, w: [118, 0.16, 170], edge: 452, wave: true }]
    : [
        { find: () => byLeft(shown('.fan-card'))[0], layer: '.hero', mood: 'lime', at: 0.66, fixed: true, w: [190, 0.2, 300], edge: 466 },
        { find: () => byLeft(shown('.fan-card')).at(-1), layer: '.hero', mood: 'pink', at: 0.36, fixed: true, w: [190, 0.2, 300], edge: 466, wave: true, delay: 120 },
      ],
  web: () => [{ find: () => shown('.wb-code')[0], layer: '.wb-hero-in', mood: 'teal', at: 0.7, fixed: true, w: [134, 0.23, 340] }],
  portfolio: () => [{ find: () => shown('.strips .strip')[0], layer: 'main', mood: 'orange', at: 0.2, w: [150, 0.215, 310] }],
  // stacked plans leave no room above the first one, so there it takes the strip
  price: () => window.matchMedia('(max-width: 900px)').matches
    ? [{ find: () => shown('.strips .strip')[0], layer: 'main', mood: 'pink', at: 0.27, w: [150, 0.2, 200] }]
    : [{ find: () => shown('.pr-card')[0], layer: '.pr-grid', mood: 'pink', at: 0.46, w: [150, 0.16, 235] }],
  contact: () => [{ find: () => shown('.c-form')[0], layer: '.contact', mood: 'blue', at: 0.3, w: [134, 0.175, 260] }],
};

let loading;
export function loadPuppet() {
  if (window.KedaCharacter) return Promise.resolve();
  loading ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error('keda-character.js did not load'));
    };
    document.head.append(s);
  });
  return loading;
}

function box(cls, parent) {
  const el = document.createElement('div');
  el.className = cls;
  el.setAttribute('aria-hidden', 'true');
  parent.append(el);
  return el;
}

function hold(opts, calm) {
  const target = opts.find();
  const layer = target?.closest(opts.layer);
  if (!layer) return null;

  const edge = opts.edge || 432;
  const back = box('kc kc-back', layer);
  const front = box('kc kc-front', layer);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  back.append(svg);
  const puppet = new window.KedaCharacter(svg, { mood: opts.mood, pose: 'idle' });
  const gloves = svg.cloneNode(false);
  gloves.removeAttribute('style');
  front.append(gloves);
  puppet.q.shadow[0].style.display = 'none';
  puppet.q.body[0].classList.add('kc-body');

  // One slot per hand on the front layer, lifted to meet the edge.
  const hands = {};
  for (const side of ['l', 'r']) {
    const slot = document.createElementNS(svg.namespaceURI, 'g');
    slot.style.transform = `translateY(${edge - HAND_Y}px)`;
    gloves.append(slot);
    hands[side] = { node: puppet.q[`${side}ag`][0], slot };
  }

  const c = { target, puppet, pose: 'idle', mood: opts.mood, in: false, busy: false, seen: false, hot: 0, tilt: 0, timers: [], anims: [] };
  let scale = 1;

  const grab = (side, animate) => {
    const { node, slot } = hands[side];
    if (node.parentNode === slot) return;
    slot.append(node);
    if (!animate) return;
    c.anims.push(slot.animate(
      [{ transform: `translateY(${edge - HAND_Y - 90}px)`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: `translateY(${edge - HAND_Y}px)`, opacity: 1 }],
      { duration: 260, easing: 'cubic-bezier(.3,0,.3,1.4)' },
    ));
  };
  const release = (side) => {
    const { node, slot } = hands[side];
    if (node.parentNode === slot) svg.append(node);
  };
  const setHands = (pose, animate) => ['l', 'r'].forEach((s) => (GRIP[pose].includes(s) ? grab(s, animate) : release(s)));

  c.setPose = (pose) => {
    if (c.pose === pose || !c.in) return;
    c.pose = pose;
    puppet.setPose(pose);
    setHands(pose, true);
  };
  c.later = (fn, ms) => c.timers.push(setTimeout(fn, ms));

  // Sit both layers on the target's top edge.
  c.place = () => {
    const w = Math.round(Math.min(opts.w[2], Math.max(opts.w[0], window.innerWidth * opts.w[1])));
    scale = w / VIEW.w;
    const cs = getComputedStyle(target);
    const m = new DOMMatrix(cs.transform === 'none' ? '' : cs.transform);
    const zoom = Math.hypot(m.a, m.b) || 1;
    const angle = Math.atan2(m.b, m.a) + (parseFloat(cs.rotate) || 0) * Math.PI / 180;
    const r = target.getBoundingClientRect();
    const p = layer.getBoundingClientRect();
    const mirrored = !opts.fixed && document.documentElement.dir !== 'rtl';
    const at = (mirrored ? 1 - opts.at : opts.at) - 0.5;
    // the strip runs wider than the screen, so measure along the screen there
    const wide = target.offsetWidth > window.innerWidth;
    const u = (wide ? window.innerWidth * at : target.offsetWidth * at) * zoom;
    const up = (target.offsetHeight / 2) * zoom;
    const cx = wide ? window.innerWidth / 2 : r.left + r.width / 2;
    const x = cx + u * Math.cos(angle) + up * Math.sin(angle);
    const y = r.top + r.height / 2 + u * Math.sin(angle) - up * Math.cos(angle);
    c.x = x;
    c.y = y;
    // a clipped layer can still be scrolled inside, e.g. by tabbing to a card
    const next = `translate(${(x - p.left + layer.scrollLeft).toFixed(1)}px, ${(y - p.top + layer.scrollTop).toFixed(1)}px) rotate(${angle.toFixed(4)}rad)`;
    if (next !== c.at || w !== c.w) {
      c.at = next;
      c.w = w;
      for (const el of [back, front]) {
        el.style.transform = next;
        el.style.setProperty('--w', `${w}px`);
        el.style.setProperty('--h', `${(VIEW.h * scale).toFixed(1)}px`);
        el.style.setProperty('--ox', `${((MID - VIEW.x) * scale).toFixed(1)}px`);
        el.style.setProperty('--oy', `${((edge - VIEW.y) * scale).toFixed(1)}px`);
      }
    }
  };
  c.lean = (deg) => {
    if (Math.abs(deg - c.tilt) < 0.02) return;
    c.tilt = deg;
    svg.style.rotate = `${deg.toFixed(2)}deg`;
  };

  c.enter = () => {
    if (c.in) return;
    c.in = true;
    back.classList.add('on');
    front.classList.add('on');
    if (calm) {
      setHands('idle', false);
      return;
    }
    const delay = opts.delay || 0;
    c.busy = true;
    c.anims.push(svg.animate([{ translate: '0 105%' }, { translate: '0 0' }], { duration: 800, delay, easing: EDGE, fill: 'backwards' }));
    c.later(() => grab('l', true), delay + 430);
    c.later(() => grab('r', true), delay + 520);
    // the card gives a little under the grip
    c.later(() => {
      c.hot = performance.now() + 700;
      c.anims.push(target.animate(
        [{ translate: '0 0' }, { translate: '0 7px', offset: 0.3 }, { translate: '0 -2px', offset: 0.65 }, { translate: '0 0' }],
        { duration: 460, easing: 'ease-out', composite: 'add' },
      ));
    }, delay + 640);
    c.later(() => {
      c.busy = false;
      if (opts.wave) {
        c.setPose('wave');
        c.busy = true;
        c.later(() => {
          c.busy = false;
          c.setPose('idle');
        }, 1900);
      }
    }, delay + 1100);
  };

  c.cheer = () => {
    if (c.busy || !c.in) return;
    c.busy = true;
    puppet.setMood(CLICK_MOOD[opts.mood]);
    c.setPose('thumb');
    c.later(() => {
      puppet.setMood(opts.mood);
      c.busy = false;
      c.setPose('idle');
    }, 1500);
  };
  c.hit = (x, y) => {
    const b = puppet.q.body[0].getBoundingClientRect();
    return c.in && y < c.y + 4 && x > b.left && x < b.right && y > b.top;
  };

  const heat = () => (c.hot = performance.now() + 1200);
  const moves = ['transitionrun', 'animationstart', 'pointerenter', 'pointerleave'];
  moves.forEach((e) => target.addEventListener(e, heat));
  c.stop = () => {
    c.timers.forEach(clearTimeout);
    c.anims.forEach((a) => a.cancel());
    moves.forEach((e) => target.removeEventListener(e, heat));
    puppet.destroy();
    back.remove();
    front.remove();
  };
  puppet.paused = true;
  heat();
  return c;
}

export default function KedaCrew({ page }) {
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 1023px)');
    const wideScreen = !small.matches;
    let crew = [];
    let raf = 0;
    let gone = false;
    let tick = 0;
    let mouse = null; // where the pointer is, null when it isn't on the page
    let focus = null; // something on the page worth looking at instead
    let io;
    let ro;
    const ac = new AbortController();
    const on = (el, type, fn, extra) => el.addEventListener(type, fn, { signal: ac.signal, passive: true, ...extra });

    const centre = (el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };

    function frame(now) {
      raf = 0;
      if (gone) return;
      tick += 1;
      const heading = document.querySelector('main h1');
      for (const c of crew) {
        if (!c.seen) continue;
        if (now < c.hot || tick % 12 === 0) c.place();
        if (!c.in) {
          const host = c.target.closest('.rv') || c.target;
          if (c.y < window.innerHeight - 10 && Number(getComputedStyle(host).opacity) > 0.9) c.enter();
          continue;
        }
        let look = null;
        if (focus) look = centre(focus);
        else if (mouse) look = mouse;
        else if (heading && page === 'home') look = tick % 12 === 0 ? centre(heading) : undefined;
        if (look) c.puppet.lookAt(look[0], look[1]);
        else if (look === null) c.puppet.lookAt(null);
        const want = look ? Math.max(-2, Math.min(2, (look[0] - c.x) / 220)) : 0;
        if (look !== undefined) c.lean(c.tilt + (want - c.tilt) * 0.1);
      }
      if (crew.some((c) => c.seen)) raf = requestAnimationFrame(frame);
    }
    const wake = () => {
      if (!raf && !gone && !calm) raf = requestAnimationFrame(frame);
    };

    function build() {
      crew.forEach((c) => c.stop());
      io?.disconnect();
      ro?.disconnect();
      crew = CREW[page](small.matches).map((o) => hold(o, calm)).filter(Boolean);
      const refit = () => crew.forEach((c) => {
        c.place();
        c.hot = performance.now() + 600;
      });
      ro = new ResizeObserver(refit);
      ro.observe(document.documentElement);
      crew.forEach((c) => ro.observe(c.target));
      if (calm) {
        crew.forEach((c) => {
          c.place();
          c.enter();
        });
        return;
      }
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const c = crew.find((k) => k.target === e.target);
          if (!c) continue;
          c.seen = e.isIntersecting;
          c.puppet.paused = !c.seen;
          c.hot = performance.now() + 1200;
        }
        wake();
      }, { rootMargin: '160px 0px 0px' });
      crew.forEach((c) => io.observe(c.target));
    }

    function start() {
      build();
      on(small, 'change', build);
      on(window.matchMedia('(max-width: 900px)'), 'change', build);
      if (calm) return;

      on(document, 'pointermove', (e) => {
        if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY];
      });
      on(document.documentElement, 'pointerleave', () => (mouse = null));
      on(document, 'click', (e) => {
        if (e.target.closest?.('a, button, input, textarea, select, label')) return;
        crew.find((c) => c.hit(e.clientX, e.clientY))?.cheer();
      });

      if (page === 'home' && wideScreen) {
        const cta = document.querySelector('.hero-cta .btn-acid');
        const point = (yes) => {
          crew.forEach((c) => {
            if (c.busy) return;
            c.setPose(yes ? (c.x < window.innerWidth / 2 ? 'pointR' : 'pointL') : 'idle');
          });
        };
        if (cta) {
          on(cta, 'pointerenter', () => point(true));
          on(cta, 'pointerleave', () => point(false));
        }
      }
      if (page === 'price') {
        document.querySelectorAll('.pr-card').forEach((card) => {
          on(card, 'pointerenter', () => (focus = card.querySelector('.pr-price') || card));
          on(card, 'pointerleave', () => (focus = null));
        });
      }
      if (page === 'contact') {
        const form = document.querySelector('.c-form');
        if (form) {
          on(form, 'focusin', (e) => (focus = e.target));
          on(form, 'focusout', () => (focus = null));
          const ok = form.querySelector('.c-note.ok');
          if (ok) {
            const mo = new MutationObserver(() => ok.classList.contains('show') && crew[0]?.cheer());
            mo.observe(ok, { attributes: true, attributeFilter: ['class'] });
            ac.signal.addEventListener('abort', () => mo.disconnect());
          }
        }
      }
    }

    // after the page has settled: the characters are never worth a slower start
    const begin = () => loadPuppet().then(() => !gone && start()).catch(() => {});
    const idle = window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 400);

    return () => {
      gone = true;
      if (window.cancelIdleCallback) cancelIdleCallback(idle);
      else clearTimeout(idle);
      cancelAnimationFrame(raf);
      ac.abort();
      io?.disconnect();
      ro?.disconnect();
      crew.forEach((c) => c.stop());
    };
  }, [page]);

  return null;
}
