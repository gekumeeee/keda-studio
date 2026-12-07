'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import SiteCursor from './SiteCursor';

const EDITABLE = 'input, textarea, select, [contenteditable="true"]';

// Wraps every public page with three page-wide behaviours:
//  - scroll reveal: anything marked .rv fades up the first time it's seen
//    (one observer for the page instead of a client component per block);
//  - content protection: no right-click menu or dragging on images, no
//    copying or cutting page text. Form fields are left alone, so the
//    contact form still takes typing, selection and paste. This is a
//    deterrent only: anyone determined can still screenshot the page or
//    read the image addresses from the page source.
//  - the custom cursor;
//  - analytics: a beacon per page view and per WhatsApp / call / booking
//    click (app/api/track; no cookies, nothing personal).
// The admin is outside this component, so none of it applies there.
function beacon(data) {
  try {
    const body = JSON.stringify(data);
    if (!navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'text/plain' }))) {
      fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  } catch {
    // never let analytics break the page
  }
}

export default function SiteChrome({ children }) {
  const ref = useRef(null);
  const pathname = usePathname();

  // one page view per route; the first in a tab session is also a "visit"
  const lastView = useRef('');
  useEffect(() => {
    if (lastView.current === pathname) return; // effects run twice in dev
    lastView.current = pathname;
    let landing = 0;
    try {
      if (!sessionStorage.getItem('kd_v')) {
        sessionStorage.setItem('kd_v', '1');
        landing = 1;
      }
    } catch {
      landing = 1;
    }
    beacon(landing ? { p: pathname, n: 1, r: document.referrer } : { p: pathname });
  }, [pathname]);

  // clicks worth knowing about: WhatsApp, phone, and anything marked data-track
  useEffect(() => {
    function onClick(e) {
      const a = e.target instanceof Element && e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const name = a.dataset.track || (/wa\.me|whatsapp/i.test(href) ? 'whatsapp' : href.startsWith('tel:') ? 'call' : href.startsWith('mailto:') ? 'email' : '');
      if (name) beacon({ e: name });
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    // ---- reveal ----
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    const watch = (scope) =>
      scope.querySelectorAll?.('.rv:not(.in)').forEach((el) => (reduced ? el.classList.add('in') : io.observe(el)));
    watch(root);
    // blocks that arrive later (a filter, a language switch) get watched too
    const mo = new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && (n.matches('.rv:not(.in)') ? io.observe(n) : watch(n)))));
    mo.observe(root, { childList: true, subtree: true });

    // ---- protection ----
    const isEditable = (el) => el instanceof Element && el.closest(EDITABLE);
    function onMenu(e) {
      if (e.target instanceof Element && e.target.closest('img, video, picture, .pf-item, .fan-card, .cl, svg')) e.preventDefault();
    }
    function onDrag(e) {
      if (e.target instanceof Element && e.target.closest('img, a')) e.preventDefault();
    }
    function onCopy(e) {
      if (!isEditable(e.target) && !isEditable(document.activeElement)) e.preventDefault();
    }
    root.addEventListener('contextmenu', onMenu);
    root.addEventListener('dragstart', onDrag);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);

    return () => {
      io.disconnect();
      mo.disconnect();
      root.removeEventListener('contextmenu', onMenu);
      root.removeEventListener('dragstart', onDrag);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCopy);
    };
  }, []);

  return (
    <div className="guard" ref={ref}>
      {children}
      <SiteCursor />
    </div>
  );
}
