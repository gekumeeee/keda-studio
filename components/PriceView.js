import Header from './Header';
import Footer from './Footer';
import PageHead, { splitTitle } from './site/PageHead';
import BlockStrip from './site/BlockStrip';
import KedaCrew from './site/KedaCrew';
import Faq from './site/Faq';
import PricingPlans from './site/PricingPlans';
import BuildPackage from './site/BuildPackage';
import { pick } from '@/lib/i18n';
import { whatsappLink } from '@/lib/pricing';

// The price page: the packages with a term switch, the small print, the FAQ
// "build your package", and a WhatsApp call to action. Everything on it comes from the pricing
// content (lib/pricing.js defaults, edited in the admin's Prices tab).
export default function PriceView({ settings, pricing, offerOn, lang = 'en' }) {
  const [line1, line2] = splitTitle(pick(pricing.heading, lang));
  const notes = pricing.notes[lang] || [];
  const faq = pricing.faq.map((f) => ({ q: pick(f.q, lang), a: pick(f.a, lang) })).filter((f) => f.q);
  const waHref = whatsappLink(pricing.whatsapp, pick(pricing.labels.ctaMessage, lang));

  return (
    <>
      <Header active="price" settings={settings} lang={lang} />
      <main id="top" className="pg-price">
        <PageHead eyebrow={pick(pricing.eyebrow, lang)} line1={line1} line2={line2} sub={pick(pricing.sub, lang)} className="price-head" />
        <BlockStrip />

        <section className="sec price-sec" id="packages">
          <div className="wrap">
            <PricingPlans pricing={pricing} offerOn={offerOn} lang={lang} />
            {pick(pricing.addon, lang) ? <p className="pr-addon rv"><span>+</span>{pick(pricing.addon, lang)}</p> : null}
            {notes.length ? (
              <ul className="pr-notes rv">
                {notes.map((n) => <li key={n}>{n}</li>)}
              </ul>
            ) : null}
          </div>
        </section>

        <BuildPackage pricing={pricing} lang={lang} />

        {faq.length ? (
          <section className="sec" id="faq" style={{ paddingTop: 0 }}>
            <div className="wrap faq">
              <div className="rv">
                <span className="eyebrow"><i />{pick(pricing.labels.faqEyebrow, lang)}</span>
                <h2 className="d">{pick(pricing.labels.faqTitle, lang)}</h2>
              </div>
              <Faq items={faq} />
            </div>
          </section>
        ) : null}

        <section className="inset" id="contact">
          <div className="cta pr-cta">
            {[['08', { '--w': 'clamp(70px,9vw,140px)', '--x': '4%', '--y': '12%', '--r': '-12deg', '--t': '7s' }],
              ['05', { '--w': 'clamp(60px,7vw,110px)', '--x': 'calc(100% - 6% - clamp(60px,7vw,110px))', '--y': '58%', '--r': '10deg', '--t': '6.6s', '--dl': '-3s' }]]
              .map(([src, s]) => (
                <div className="hb" style={s} key={src} aria-hidden="true">
                  <img src={`/blocks/block-${src}.svg`} alt="" draggable={false} />
                </div>
              ))}
            <h2 className="d rv">{pick(pricing.cta.heading, lang)}</h2>
            <p className="rv" style={{ '--d': '.08s' }}>{pick(pricing.cta.lead, lang)}</p>
            {waHref ? (
              <div className="cta-act rv" style={{ '--d': '.14s' }}>
                <a className="btn btn-ink" href={waHref} target="_blank" rel="noopener noreferrer" data-track="whatsapp:price">
                  <span>{pick(pricing.cta.button, lang)}</span>
                </a>
              </div>
            ) : null}
          </div>
        </section>
        <KedaCrew page="price" />
      </main>
      <Footer settings={settings} lang={lang} />
    </>
  );
}
