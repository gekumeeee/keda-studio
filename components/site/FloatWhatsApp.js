'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Things the button must never sit on top of.
const BUTTONS = '.btn, .bp-count button, .bp-switch, .bp-plat, .bp-reset, .pr-switch button, .mail, .faq button, .faq summary, .tab, .fp, .c-fld input, .c-fld select, .c-fld textarea, footer a';
const GAP = 8;

// The WhatsApp button fixed to the corner of every public page. On a phone
// the content is as wide as the screen, so it moves above the price page's
// stuck total box, and steps aside while any other button is passing under it.
export default function FloatWhatsApp({ href, lang }) {
  const ref = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const place = () => {
      raf = 0;
      const vh = window.innerHeight;
      const size = el.offsetHeight;
      const base = parseFloat(getComputedStyle(el).bottom) || 16;
      const box = el.getBoundingClientRect();
      const hits = (r, top) => r.width && r.left < box.right + GAP && r.right > box.left - GAP && r.top < top + size + GAP && r.bottom > top - GAP;
      let top = vh - base - size;
      const total = document.querySelector('.bp-total')?.getBoundingClientRect();
      const lifted = total && hits(total, top) && total.top - size - GAP * 2 > 90;
      if (lifted) top = total.top - size - GAP * 2;
      const away = [...document.querySelectorAll(BUTTONS)].some((b) => b !== el && hits(b.getBoundingClientRect(), top));
      el.style.setProperty('--lift', `${lifted ? top - (vh - base - size) : 0}px`);
      el.classList.toggle('away', away);
      el.inert = away;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const total = document.querySelector('.bp-total');
    const ro = new ResizeObserver(queue);
    ro.observe(document.body);
    if (total) ro.observe(total);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [pathname]);

  if (!href) return null;
  return (
    <a ref={ref} className="wa-float" href={href} target="_blank" rel="noopener noreferrer" data-track="whatsapp:float" aria-label={lang === 'ar' ? 'كلمنا واتساب' : 'Chat on WhatsApp'}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.07-.12-.27-.2-.57-.34M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.9a11.8 11.8 0 0 0-3.48-8.41" />
      </svg>
    </a>
  );
}
