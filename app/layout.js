import './globals.css';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/site';

// Defaults every page inherits and can override. metadataBase is what makes
// the relative image/canonical paths below resolve to absolute URLs — social
// crawlers reject relative ones, so without it a shared link renders as bare
// text no matter what else is set here.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    // Page titles read "Portfolio — KEDA Agency" without each page
    // repeating the suffix.
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: 'ar_EG',
    alternateLocale: 'en_US',
    // The image itself comes from app/opengraph-image.js — Next attaches it
    // automatically, so listing it here would only duplicate the tag.
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
};

// Only passes its children through. <html> needs the page's language, and
// that comes from the address on the public site (/ar, /en) but from the
// cookie elsewhere, so each part of the app renders components/HtmlShell.js
// itself: app/[lang], app/admin, app/report-template and app/not-found.js.
export default function RootLayout({ children }) {
  return children;
}
