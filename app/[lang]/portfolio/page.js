import { pageLang } from '@/lib/pageLang';
import { getProjects, getClients } from '@/lib/store';
import { publicClient, pageMetadata } from '@/lib/site';
import { getSiteSettings } from '@/lib/siteData';
import PortfolioView from '@/components/PortfolioView';

const META = {
  ar: { title: 'اعمالنا: تصميمات وسوشيال ميديا وهويات | KEDA Agency', description: 'شوف شغل KEDA الحقيقي مع مدرسين وبراندات في مصر: تصميمات سوشيال ميديا وهويات وحملات.' },
  en: { title: 'Our work: social media design & branding | KEDA Agency', description: 'Real work by KEDA for teachers and brands in Egypt: social media design, identities and campaigns.' },
};

export async function generateMetadata({ params }) {
  const lang = await pageLang(params);
  return pageMetadata({ lang, ...META[lang], path: '/portfolio' });
}

export default async function PortfolioPage({ params, searchParams }) {
  const lang = await pageLang(params);
  // ?client=<id> opens the page on one client's gallery (the hero cards and
  // the clients strip link here that way)
  const query = await searchParams;
  const initialClient = typeof query?.client === 'string' ? query.client.slice(0, 200) : '';
  const [projects, settings, allClients] = await Promise.all([getProjects(), getSiteSettings(), getClients()]);
  return <PortfolioView projects={projects} settings={settings} clients={allClients.map(publicClient)} lang={lang} initialClient={initialClient} />;
}
