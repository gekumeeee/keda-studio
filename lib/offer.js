// The special offer on the price page: on/off, wording in both languages, and
// the first and last day it runs (Cairo dates, both included). No server-only
// imports: the page works it out on the server and the badge keeps checking
// in the browser, so it goes away on time without a redeploy or a reload.
// Prices are never touched by any of this.

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const cairoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });

export const DEFAULT_OFFER = {
  on: false,
  text: { ar: 'عرض خاص على كل الباقات لحد {date}', en: 'Special offer on every package until {date}' },
  from: '',
  until: '',
};

// a real calendar day as YYYY-MM-DD, else ''
export function cleanDay(v) {
  if (typeof v !== 'string' || !DAY.test(v)) return '';
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : '';
}

export function cleanOffer(v) {
  const s = v && typeof v === 'object' ? v : {};
  const words = (l) => (typeof s.text?.[l] === 'string' && s.text[l].trim() ? s.text[l].trim().slice(0, 120) : DEFAULT_OFFER.text[l]);
  return { on: s.on === true, text: { en: words('en'), ar: words('ar') }, from: cleanDay(s.from), until: cleanDay(s.until) };
}

// Why this offer can't be saved as it is, or ''.
export function offerProblem(offer) {
  if (offer.on && !offer.until) return 'The offer needs an end date before it can be switched on';
  if (offer.from && offer.until && offer.from > offer.until) return 'The offer’s end date is before its start date';
  return '';
}

export function offerActive(offer, now = new Date()) {
  if (!offer?.on || !offer.until || offerProblem(offer)) return false;
  const today = cairoDay.format(now);
  return (!offer.from || today >= offer.from) && today <= offer.until;
}

export function offerDate(day, lang) {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(new Date(`${day}T00:00:00Z`));
}

// What the badge says, and the "until" line beside it when the wording
// doesn't already carry the date.
export function offerWords(offer, lang) {
  const date = offerDate(offer.until, lang);
  const text = offer.text[lang] || offer.text.ar;
  return {
    text: text.replaceAll('{date}', date),
    until: text.includes('{date}') ? '' : lang === 'ar' ? `العرض لحد ${date}` : `Offer ends ${date}`,
  };
}
