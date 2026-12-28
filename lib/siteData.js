import { getSettings, getPricing } from './store';
import { mergeSettings } from './defaults';
import { mergePricing } from './pricing';

// Site content ready for a public page. The WhatsApp number has one home,
// settings.whatsapp; until it's saved there, the number from the price page's
// content is used, so nothing changes for content saved before the move.
export function withWhatsapp(settings, pricing) {
  return settings.whatsapp ? settings : { ...settings, whatsapp: pricing.whatsapp };
}

export async function getSiteSettings(options) {
  const [saved, pricing] = await Promise.all([getSettings(options), getPricing(options)]);
  return withWhatsapp(mergeSettings(saved), mergePricing(pricing));
}

export async function getSitePricing(options) {
  const [settings, pricing] = await Promise.all([getSiteSettings(options), getPricing(options)]);
  return { ...mergePricing(pricing), whatsapp: settings.whatsapp };
}

// Only what the header and footer show. This is part of every page's data.
export function footerSettings(s) {
  const { contactEmail, footerNote, facebookUrl, instagramUrl, behanceUrl, xUrl } = s;
  return { contactEmail, footerNote, facebookUrl, instagramUrl, behanceUrl, xUrl };
}
