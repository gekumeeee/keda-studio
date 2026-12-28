import './admin.css';
import { cookies } from 'next/headers';
import HtmlShell from '@/components/HtmlShell';
import { LANG_COOKIE } from '@/lib/i18n';

// The admin and the content plan. Their stylesheet is imported here, not in
// the root layout, so it never loads on the public site (and the site's never
// loads here): both use short class names like .panel and .btn.
export default async function AdminLayout({ children }) {
  const lang = (await cookies()).get(LANG_COOKIE)?.value === 'ar' ? 'ar' : 'en';
  return <HtmlShell lang={lang}>{children}</HtmlShell>;
}
