import { cookies } from 'next/headers';
import { getSettings, getPricing } from '@/lib/store';
import { mergeSettings } from '@/lib/defaults';
import { normalizeLang, LANG_COOKIE } from '@/lib/i18n';
import { mergePricing } from '@/lib/pricing';
import PriceView from '@/components/PriceView';
import { pageMetadata } from '@/lib/site';

// See app/page.js for why there's no `force-dynamic` export here.
export async function generateMetadata() {
  const lang = normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
  return pageMetadata({
    title: lang === 'ar' ? 'أسعار باقات السوشيال ميديا | KEDA Agency' : 'Social media packages & prices | KEDA Agency',
    description:
      lang === 'ar'
        ? 'باقات KEDA الشهرية للسوشيال ميديا: تصميمات وريلز وخطة محتوى ونشر — بأسعار واضحة وخصم على اشتراك 3 و6 شهور.'
        : 'KEDA’s monthly social media packages — designs, reels, a content plan and publishing, with clear prices and savings on 3- and 6-month plans.',
    path: '/price',
  });
}

export default async function PricePage() {
  const lang = normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
  const [settings, pricing] = await Promise.all([getSettings(), getPricing()]);
  return <PriceView settings={mergeSettings(settings)} pricing={mergePricing(pricing)} lang={lang} />;
}
