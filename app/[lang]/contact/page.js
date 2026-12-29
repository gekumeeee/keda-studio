import { pageLang } from '@/lib/pageLang';
import { getSiteSettings } from '@/lib/siteData';
import { UI, pick } from '@/lib/i18n';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHead from '@/components/site/PageHead';
import BlockStrip from '@/components/site/BlockStrip';
import KedaCrew from '@/components/site/KedaCrew';
import ContactForm from '@/components/ContactForm';
import EmailCopy from '@/components/EmailCopy';
import { pageMetadata } from '@/lib/site';

export const revalidate = 300;

const META = {
  ar: { title: 'تواصل معنا | KEDA Agency', description: 'كلمنا عن مشروعك واتساب او من الفورم، وهنرد عليك في اقرب وقت.' },
  en: { title: 'Contact us | KEDA Agency', description: 'Tell us about your project on WhatsApp or through the form, and we’ll get back to you.' },
};

export async function generateMetadata({ params }) {
  const lang = await pageLang(params);
  return pageMetadata({ lang, ...META[lang], path: '/contact' });
}

export default async function ContactPage({ params }) {
  const lang = await pageLang(params);
  const t = UI[lang];
  const settings = await getSiteSettings();

  return (
    <>
      <Header active="contact" settings={settings} lang={lang} />
      <main id="top" className="pg-contact">
        <PageHead
          eyebrow={t.contact.eyebrow}
          line1={pick(settings.contactHeadingLine1, lang)}
          line2={pick(settings.contactHeadingLine2, lang)}
        />
        <BlockStrip />
        <section className="sec">
          <div className="wrap contact">
            <div className="contact-side rv">
              <h2 className="d" style={{ fontSize: 'clamp(34px,4vw,56px)' }}>{t.contact.heading}</h2>
              <p className="lead">{t.contact.sub}</p>
              {settings.contactEmail ? (
                <EmailCopy
                  email={settings.contactEmail}
                  dropLabel={pick(settings.contactDropLabel, lang)}
                  copyLabel={t.contact.copyEmail}
                  copiedLabel={t.contact.copiedEmail}
                />
              ) : null}
            </div>
            <ContactForm lang={lang} />
          </div>
        </section>
        <KedaCrew page="contact" />
      </main>
      <Footer settings={settings} lang={lang} />
    </>
  );
}
