import { SITE_URL, SITE_NAME, siteDescription } from './site';

// Structured data for search engines, from the same content the pages show.
export function organizationLd(settings, lang) {
  let digits = String(settings.whatsapp || '').replace(/\D/g, '');
  if (digits.startsWith('0') && !digits.startsWith('00')) digits = `20${digits.slice(1)}`;
  const sameAs = [settings.facebookUrl, settings.instagramUrl, settings.behanceUrl, settings.xUrl].filter((u) => /^https?:/.test(u || ''));
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/${lang}`,
    logo: `${SITE_URL}/brand/keda-logo-black.png`,
    description: siteDescription(lang),
    address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(digits ? { contactPoint: { '@type': 'ContactPoint', telephone: `+${digits}`, contactType: 'customer service', availableLanguage: ['ar', 'en'] } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function faqLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
