import { SITE_URL, PUBLIC_ROUTES, languageUrls } from '@/lib/site';
import { LANGS } from '@/lib/i18n';

// Served at /sitemap.xml. Only the public pages — the site has no
// per-project routes yet, so there's nothing else worth handing a crawler.
// Priorities say what matters commercially: the work and the way to get in
// touch, before the about page.
const PRIORITY = {
  '': 1,
  '/portfolio': 0.9,
  '/web': 0.9,
  '/price': 0.9,
  '/contact': 0.8,
  '/about': 0.7,
};

export default function sitemap() {
  const lastModified = new Date();
  return PUBLIC_ROUTES.flatMap((route) => LANGS.map((lang) => ({
    url: `${SITE_URL}/${lang}${route}`,
    alternates: { languages: languageUrls(route) },
    lastModified,
    changeFrequency: route === '/portfolio' ? 'weekly' : 'monthly',
    priority: PRIORITY[route] ?? 0.5,
  })));
}
