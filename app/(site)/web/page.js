import { cookies } from 'next/headers';
import { getSettings, getWebsites } from '@/lib/store';
import { mergeSettings } from '@/lib/defaults';
import { normalizeLang, LANG_COOKIE } from '@/lib/i18n';
import { mergeWebsites } from '@/lib/websites';
import WebView from '@/components/WebView';
import { pageMetadata } from '@/lib/site';

// See app/page.js for why there's no `force-dynamic` export here.
export async function generateMetadata() {
  const lang = normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
  return pageMetadata({
    title: lang === 'ar' ? 'تصميم وبرمجة مواقع | KEDA Agency' : 'Web design & development | KEDA Agency',
    description:
      lang === 'ar'
        ? 'مواقع ومتاجر ومنصات صممتها وبرمجتها KEDA — افتحها وشوفها لايف.'
        : 'Websites, online stores and platforms designed and built by KEDA — open them live.',
    path: '/web',
  });
}

export default async function WebPage() {
  const lang = normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
  const [settings, websites] = await Promise.all([getSettings(), getWebsites()]);
  return <WebView settings={mergeSettings(settings)} websites={mergeWebsites(websites)} lang={lang} />;
}
