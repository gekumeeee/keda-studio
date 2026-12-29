import Link from 'next/link';
import Header from './Header';
import Footer from './Footer';
import PageHead, { splitTitle } from './site/PageHead';
import BlockStrip from './site/BlockStrip';
import AboutCrew from './site/AboutCrew';
import AboutWord from './site/AboutWord';
import ImpactStats from './site/ImpactStats';
import CtaBlock from './site/CtaBlock';
import { ArrowIcon } from './site/Icons';
import { imgProps } from '@/lib/images';
import { SITE_COPY, pick, langPath } from '@/lib/i18n';

// The about page: the crew standing under the title, then the acid panel
// where they finish the word "كده" above who KEDA is.
export default function AboutView({ settings, counts, lang = 'en' }) {
  const c = SITE_COPY[lang].about;
  const [line1, line2] = splitTitle(pick(settings.aboutPanelHeading, lang));
  const eyebrow = pick(settings.aboutEyebrow, lang);

  return (
    <>
      <Header active="about" settings={settings} lang={lang} />
      <main id="top" className="pg-about">
        <PageHead eyebrow={eyebrow} line1={line1} line2={line2} sub={c.pageSub} className="crewed" faces={false}>
          <AboutCrew copy={c.team} />
        </PageHead>
        <BlockStrip />
        <section className="sec" id="about">
          <div className="wrap ab rv">
            <AboutWord copy={c.again}>
              <p className="ab-ph"><b>{pick(settings.aboutSideLabel, lang)}</b> <span dir="ltr">/ˈke.da/</span> <i>{c.kind}</i></p>
            </AboutWord>
            <div className="ab-grid">
              <div>
                <h2 className="d">{pick(settings.aboutHeading, lang).replace(/\n/g, ' ')}</h2>
                {settings.aboutImage ? (
                  <img className="ab-photo" {...imgProps(settings.aboutImage, '(max-width:900px) 90vw, 480px')} alt="" loading="lazy" draggable={false} />
                ) : null}
              </div>
              <div className="ab-text">
                <p className="ab-def"><b>{c.defTag}</b> {c.def}</p>
                <p>{pick(settings.aboutBody, lang)}</p>
                <div className="ab-pills">
                  {c.pills.map((p) => <span key={p}>{p}</span>)}
                </div>
                <Link className="btn btn-ink" href={langPath(lang, '/contact')}>
                  <span>{pick(settings.ctaButton, lang)}</span>
                  <ArrowIcon />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <ImpactStats settings={settings} counts={counts} lang={lang} padTop={false} />
        <CtaBlock settings={settings} lang={lang} />
      </main>
      <Footer settings={settings} lang={lang} />
    </>
  );
}
