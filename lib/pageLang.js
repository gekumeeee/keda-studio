import { notFound } from 'next/navigation';
import { LANGS } from './i18n';

// The language in a public page's address; anything else there is a 404.
// Checked here and not with `dynamicParams = false`: that setting also refuses
// to rebuild a page after its cached copy is dropped, so the first save in the
// admin would take the page down.
export async function pageLang(params) {
  const { lang } = await params;
  if (!LANGS.includes(lang)) notFound();
  return lang;
}
