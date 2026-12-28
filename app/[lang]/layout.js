import './site.css';
import HtmlShell from '@/components/HtmlShell';
import SiteChrome from '@/components/site/SiteChrome';
import FloatWhatsApp from '@/components/site/FloatWhatsApp';
import JsonLd from '@/components/site/JsonLd';
import { LANGS } from '@/lib/i18n';
import { pageLang } from '@/lib/pageLang';
import { getSiteSettings } from '@/lib/siteData';
import { waLink } from '@/lib/contact';
import { organizationLd } from '@/lib/jsonLd';

// The public pages, in Arabic under /ar and English under /en (old addresses
// without a language are redirected in next.config.mjs). Their stylesheet is
// imported here rather than in the root layout so it never loads on the
// admin, which has its own (app/admin/admin.css) using the same class names.
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function SiteLayout({ children, params }) {
  const lang = await pageLang(params);
  const settings = await getSiteSettings();
  return (
    <HtmlShell lang={lang}>
      {/* without scripts nothing would ever reveal the .rv blocks */}
      <noscript>
        <style>{'.rv{opacity:1 !important;transform:none !important}'}</style>
      </noscript>
      <JsonLd data={organizationLd(settings, lang)} />
      <SiteChrome>
        {children}
        <FloatWhatsApp href={waLink(settings, lang)} lang={lang} />
      </SiteChrome>
    </HtmlShell>
  );
}
