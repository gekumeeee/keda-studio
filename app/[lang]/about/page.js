import { pageLang } from '@/lib/pageLang';
import { getProjects, getClients } from '@/lib/store';
import { getSiteSettings } from '@/lib/siteData';
import { siteCounts } from '@/lib/stats';
import AboutView from '@/components/AboutView';
import { pageMetadata } from '@/lib/site';

export const revalidate = 300;

const META = {
  ar: { title: 'احنا مين | KEDA Agency', description: 'KEDA وكالة براندنج وسوشيال ميديا في القاهرة بتشتغل مع المدرسين والبراندات في مصر. اعرف احنا مين وبنشتغل ازاي.' },
  en: { title: 'About us | KEDA Agency', description: 'KEDA is a branding and social media agency in Cairo working with teachers and brands in Egypt. Meet the agency behind the work.' },
};

export async function generateMetadata({ params }) {
  const lang = await pageLang(params);
  return pageMetadata({ lang, ...META[lang], path: '/about' });
}

export default async function AboutPage({ params }) {
  const lang = await pageLang(params);
  const [settings, projects, clients] = await Promise.all([getSiteSettings(), getProjects(), getClients()]);
  return <AboutView settings={settings} lang={lang} counts={siteCounts(projects, clients)} />;
}
