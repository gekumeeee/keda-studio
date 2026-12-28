import { pageLang } from '@/lib/pageLang';
import { getSiteSettings, getSitePricing } from '@/lib/siteData';
import { offerActive } from '@/lib/offer';
import { pick } from '@/lib/i18n';
import { faqLd } from '@/lib/jsonLd';
import PriceView from '@/components/PriceView';
import JsonLd from '@/components/site/JsonLd';
import { pageMetadata } from '@/lib/site';

export const revalidate = 300;

const META = {
  ar: { title: 'أسعار باقات السوشيال ميديا | KEDA Agency', description: 'باقات KEDA الشهرية للسوشيال ميديا: تصميمات وريلز وخطة محتوى ونشر — بأسعار واضحة وخصم على اشتراك 3 و6 شهور.' },
  en: { title: 'Social media packages & prices | KEDA Agency', description: 'KEDA’s monthly social media packages — designs, reels, a content plan and publishing, with clear prices and savings on 3- and 6-month plans.' },
};

export async function generateMetadata({ params }) {
  const lang = await pageLang(params);
  return pageMetadata({ lang, ...META[lang], path: '/price' });
}

export default async function PricePage({ params }) {
  const lang = await pageLang(params);
  const [settings, pricing] = await Promise.all([getSiteSettings(), getSitePricing()]);
  const faq = pricing.faq.map((f) => ({ q: pick(f.q, lang), a: pick(f.a, lang) })).filter((f) => f.q && f.a);
  return (
    <>
      {faq.length ? <JsonLd data={faqLd(faq)} /> : null}
      <PriceView settings={settings} pricing={pricing} offerOn={offerActive(pricing.promo)} lang={lang} />
    </>
  );
}
