import LoadingSplash from './LoadingSplash';
import { SPLASH_COOKIE } from '@/lib/site';

// Runs before the first paint: the visitor's saved theme (shared by the site
// and the admin), else dark; and whether to play the splash, which is only
// for the first page of a browser session. Reading the cookie here instead of
// on the server is what lets the public pages be cached and served as they
// are. Kept tiny and dependency-free on purpose.
const BOOT_SCRIPT =
  `try{var d=document.documentElement;if(document.cookie.indexOf('${SPLASH_COOKIE}=')<0)d.dataset.splash='1';` +
  "var t=localStorage.getItem('keda-theme');d.dataset.theme=t==='light'?'light':'dark'}catch(e){}";

export default function HtmlShell({ lang, children }) {
  return (
    // data-theme is the server's default (dark, the brand's own); the inline
    // script swaps in a saved choice before the first paint, which is why the
    // attributes are exempt from the hydration check.
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Baloo+Bhaijaan+2:wght@600;700;800&family=Cairo:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <LoadingSplash />
        {children}
      </body>
    </html>
  );
}
