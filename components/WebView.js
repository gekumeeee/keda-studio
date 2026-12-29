import { JetBrains_Mono } from 'next/font/google';
import Header from './Header';
import Footer from './Footer';
import WebShowcase from './site/WebShowcase';
import KedaCrew from './site/KedaCrew';
import { pick, langPath } from '@/lib/i18n';

// Only this page loads the mono font (self-hosted by next/font at build).
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '600', '800'], variable: '--mono', display: 'swap' });

// /web — the sites and platforms KEDA built. The page switches the site into
// "code mode": a terminal boot on the way in, a dark editor look with the
// brand colours as syntax colours, and each project in a browser window
// that opens the real site. Content: lib/websites.js, admin Websites tab.
export default function WebView({ settings, websites, lang = 'en' }) {
  const items = websites.items.filter((s) => s.live);
  const intro = websites.intro;
  const ar = lang === 'ar';

  return (
    <>
      <Header active="web" settings={settings} lang={lang} />
      <main id="top" className={`web-mode pg-web ${mono.variable}`}>
        <section className="wb-hero">
          <div className="wrap wb-hero-in">
            <div className="wb-hero-txt">
              <span className="wb-eyebrow rv"><i>{'//'}</i> {pick(intro.eyebrow, lang)}</span>
              <h1 className="d wb-title rv" style={{ '--d': '.06s' }}>
                {pick(intro.heading, lang)}<span className="wb-caret" aria-hidden="true" />
              </h1>
              <p className="wb-sub rv" style={{ '--d': '.12s' }}>{pick(intro.sub, lang)}</p>
            </div>
            <pre className="wb-code rv" style={{ '--d': '.16s' }} dir="ltr" aria-hidden="true">
              <span className="ln">1</span><span className="k">const</span> <span className="v">keda</span> <span className="p">=</span> <span className="p">{'{'}</span>{'\n'}
              <span className="ln">2</span>  <span className="key">design</span><span className="p">:</span> <span className="s">&quot;brand-first&quot;</span><span className="p">,</span>{'\n'}
              <span className="ln">3</span>  <span className="key">code</span><span className="p">:</span> <span className="s">&quot;fast &amp; clean&quot;</span><span className="p">,</span>{'\n'}
              <span className="ln">4</span>  <span className="key">languages</span><span className="p">:</span> <span className="p">[</span><span className="s">&quot;ar&quot;</span><span className="p">,</span> <span className="s">&quot;en&quot;</span><span className="p">],</span>{'\n'}
              <span className="ln">5</span>  <span className="key">shipped</span><span className="p">:</span> <span className="n">{items.length}</span><span className="p">,</span>{'\n'}
              <span className="ln">6</span><span className="p">{'};'}</span>{'\n'}
              <span className="ln">7</span><span className="c">{ar ? '// افتح أي موقع تحت وشوفه لايف' : '// open any site below, live'}</span>
            </pre>
          </div>
        </section>

        <WebShowcase items={items} lang={lang} />

        <section className="wb-cta">
          <div className="wrap">
            <div className="wb-term rv">
              <div className="wb-term-bar" aria-hidden="true"><i /><i /><i /><span>keda — zsh</span></div>
              <div className="wb-term-body">
                <p dir="ltr"><b>$</b> keda new-site --for <span className="s">&quot;you&quot;</span></p>
                <h2 className="d">{pick(intro.cta, lang)}</h2>
                <a className="btn btn-acid" href={langPath(lang, '/contact')} data-track="web:cta"><span>{ar ? 'ابدأ مشروعك' : 'Start your project'}</span></a>
              </div>
            </div>
          </div>
        </section>
        <KedaCrew page="web" />
      </main>
      <Footer settings={settings} lang={lang} />
    </>
  );
}
