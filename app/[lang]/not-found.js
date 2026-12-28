import NotFoundView from '@/components/NotFoundView';
import { getSiteSettings, footerSettings } from '@/lib/siteData';

export default async function NotFound() {
  return <NotFoundView settings={footerSettings(await getSiteSettings())} />;
}
