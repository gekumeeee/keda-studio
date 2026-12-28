import HtmlShell from '@/components/HtmlShell';
import SiteChrome from '@/components/site/SiteChrome';
import NotFoundView from '@/components/NotFoundView';
import { getSiteSettings, footerSettings } from '@/lib/siteData';
import { DEFAULT_LANG } from '@/lib/i18n';
// This page renders outside app/[lang], so it brings the page shell and the
// public stylesheet itself.
import './[lang]/site.css';

// Any URL that isn't a page and has no language in it. It mustn't read
// cookies: Next includes it with every page, and that would stop the public
// pages from being cached.
export const metadata = { title: 'الصفحة مش موجودة', robots: { index: false } };

export default async function NotFound() {
  return (
    <HtmlShell lang={DEFAULT_LANG}>
      <SiteChrome>
        <NotFoundView settings={footerSettings(await getSiteSettings())} />
      </SiteChrome>
    </HtmlShell>
  );
}
