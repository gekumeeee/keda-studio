import { pageLang } from '@/lib/pageLang';
import { getWebsites } from '@/lib/store';
import { getSiteSettings } from '@/lib/siteData';
import { mergeWebsites } from '@/lib/websites';
import WebView from '@/components/WebView';
import { pageMetadata } from '@/lib/site';

export const revalidate = 300;

const META = {
  ar: { title: 'تصميم وبرمجة مواقع | KEDA Agency', description: 'مواقع ومتاجر ومنصات صممتها وبرمجتها KEDA — افتحها وشوفها لايف.' },
  en: { title: 'Web design & development | KEDA Agency', description: 'Websites, online stores and platforms designed and built by KEDA — open them live.' },
};

export async function generateMetadata({ params }) {
  const lang = await pageLang(params);
  return pageMetadata({ lang, ...META[lang], path: '/web' });
}

export default async function WebPage({ params }) {
  const lang = await pageLang(params);
  const [settings, websites] = await Promise.all([getSiteSettings(), getWebsites()]);
  return <WebView settings={settings} websites={mergeWebsites(websites)} lang={lang} />;
}
