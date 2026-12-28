import { pick } from './i18n';
import { whatsappLink } from './pricing';

// The one WhatsApp link every general button uses: the number and the ready
// message set in the admin (Site Content → Contact & social).
export const waLink = (settings, lang) => whatsappLink(settings.whatsapp, pick(settings.waMessage, lang));
