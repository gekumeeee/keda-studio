'use client';

import { usePathname } from 'next/navigation';
import { LANG_COOKIE } from '@/lib/i18n';

// Each language has its own address (/ar/…, /en/…), so this is a link to the
// same page in the other one. Clicking it also remembers the choice, which is
// what the bare domain follows (next.config.mjs). A full page load on
// purpose: <html> changes language and direction with it.
export default function LangToggle({ lang }) {
  const pathname = usePathname();
  const next = lang === 'ar' ? 'en' : 'ar';
  const rest = /^\/(ar|en)(\/|$)/.test(pathname || '') ? pathname.replace(/^\/(ar|en)/, '') : '';
  const href = `/${next}${rest}`;

  function onClick(e) {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.location.assign(href + window.location.search + window.location.hash);
  }

  return (
    <a
      className="lang"
      href={href}
      hrefLang={next}
      onClick={onClick}
      aria-label={next === 'ar' ? 'التبديل إلى العربية' : 'Switch to English'}
      title={next === 'ar' ? 'العربية' : 'English'}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" />
      </svg>
      <span lang={next}>{next === 'ar' ? 'ع' : 'EN'}</span>
    </a>
  );
}
