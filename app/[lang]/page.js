import { pageLang } from '@/lib/pageLang';
import { getProjects, getClients } from '@/lib/store';
import { publicClient, pageMetadata } from '@/lib/site';
import { getSiteSettings } from '@/lib/siteData';
import { siteCounts } from '@/lib/stats';
import { SITE_COPY, UI } from '@/lib/i18n';
import { faqLd } from '@/lib/jsonLd';
import HomeView from '@/components/HomeView';
import JsonLd from '@/components/site/JsonLd';
import { buildFanCards, faceFor, projectImage } from '@/lib/cardFan';
import { getSwatch } from '@/lib/imageSwatch';
import { sizedUrl } from '@/lib/images';

// Built once and kept for five minutes (saving anything in the admin that
// this page reads refreshes it straight away), so a visit costs no function.
export const revalidate = 300;

const TITLES = {
  ar: 'KEDA | وكالة براندنج وسوشيال ميديا في القاهرة',
  en: 'KEDA | Branding & social media agency in Cairo',
};

export async function generateMetadata({ params }) {
  const lang = await pageLang(params);
  return pageMetadata({ lang, title: TITLES[lang], path: '/' });
}

export default async function HomePage({ params }) {
  const lang = await pageLang(params);
  const [projects, allClients, settings] = await Promise.all([getProjects(), getClients(), getSiteSettings()]);
  const clients = allClients.map(publicClient);
  // The hero card fan is assembled here because each image's colours are
  // read on the server (lib/imageSwatch.js), so the brand character on the
  // card can match the picture it sits on. Colours are cached per image, so
  // this only costs anything the first time an image is seen.
  const fanCards = await Promise.all(
    buildFanCards(clients, projects, lang).map(async (card, i) => ({
      ...card,
      slides: await Promise.all(card.slides.map(async (src) => ({ src, face: faceFor(await getSwatch(sizedUrl(src, 480)), i) }))),
    }))
  );
  // the three pieces picked for the teachers section, in the picked order
  const teacherWorks = settings.teachersWorks
    .map((id) => projects.find((p) => p.id === id && p.status === 'live'))
    .filter((p) => p && projectImage(p))
    .map((p) => {
      const client = clients.find((c) => c.id === p.clientId)?.name || (p.client && p.client !== 'Placeholder' ? p.client : '');
      return {
        id: p.id,
        image: projectImage(p),
        title: p.title || '',
        client,
        label: UI[lang].filters[p.category] || p.category || '',
        href: p.clientId ? `/portfolio?client=${encodeURIComponent(p.clientId)}` : '/portfolio',
      };
    });

  return (
    <>
      <JsonLd data={faqLd(SITE_COPY[lang].faq.items)} />
      <HomeView
        clients={clients}
        settings={settings}
        lang={lang}
        fanCards={fanCards}
        teacherWorks={teacherWorks}
        counts={siteCounts(projects, allClients)}
      />
    </>
  );
}
