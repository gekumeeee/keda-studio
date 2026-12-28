'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import PageHead from './site/PageHead';
import BlockStrip from './site/BlockStrip';
import { ArrowIcon } from './site/Icons';
import { UI, langPath, normalizeLang } from '@/lib/i18n';

// A normal page of the site, with the header, a way home and the footer. A
// not-found page isn't given its address's params, so the language is read in
// a client component.
export default function NotFoundView({ settings }) {
  const lang = normalizeLang(useParams()?.lang);
  const t = UI[lang].notFound;
  const [line1, ...rest] = t.heading.split(' ');
  return (
    <>
      <Header settings={settings} lang={lang} />
      <main id="top">
        <PageHead className="nf" eyebrow="404" line1={line1} line2={rest.join(' ')} sub={t.sub}>
          <div className="hero-cta rv" style={{ '--d': '.24s' }}>
            <Link className="btn btn-acid" href={langPath(lang)}>
              <span>{t.home.replace(/\s*[→←]\s*$/, '')}</span>
              <ArrowIcon />
            </Link>
          </div>
        </PageHead>
        <BlockStrip />
      </main>
      <Footer settings={settings} lang={lang} />
    </>
  );
}
