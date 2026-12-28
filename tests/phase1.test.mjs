// npm test: the rules that have to hold whatever the admin types.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanOffer, offerActive, offerProblem, offerWords } from '../lib/offer.js';
import { siteCounts, visibleImpact } from '../lib/stats.js';

const offer = (o) => cleanOffer({ on: true, from: '2027-01-10', until: '2027-01-15', ...o });

test('offer runs from the start of its first Cairo day to the end of its last', () => {
  // Cairo is UTC+2 in January
  assert.equal(offerActive(offer(), new Date('2027-01-09T21:59:00Z')), false);
  assert.equal(offerActive(offer(), new Date('2027-01-09T22:00:00Z')), true);
  assert.equal(offerActive(offer(), new Date('2027-01-15T21:59:00Z')), true);
  assert.equal(offerActive(offer(), new Date('2027-01-15T22:00:00Z')), false);
});
test('offer follows Cairo summer time (UTC+3)', () => {
  const summer = offer({ from: '', until: '2027-07-15' });
  assert.equal(offerActive(summer, new Date('2027-07-15T20:59:00Z')), true);
  assert.equal(offerActive(summer, new Date('2027-07-15T21:00:00Z')), false);
});
test('offer needs an end date, and dates in order', () => {
  assert.ok(offerProblem(offer({ until: '' })));
  assert.equal(offerActive(offer({ until: '' })), false);
  assert.ok(offerProblem(offer({ until: '2027-01-01' })));
  assert.equal(cleanOffer({ until: '2027-02-31' }).until, '');
  assert.equal(offerActive(offer({ on: false }), new Date('2027-01-12T12:00:00Z')), false);
});
test('offer wording carries the date once', () => {
  assert.deepEqual(offerWords(offer(), 'ar'), { text: 'عرض خاص على كل الباقات لحد 15 يناير', until: '' });
  assert.equal(offerWords(offer({ text: { ar: 'خصم' } }), 'ar').until, 'العرض لحد 15 يناير');
});
test('numbers: counted ones are never typed, others need a value and a tick', () => {
  const counts = siteCounts([{ status: 'live', image: 'x' }, { status: 'draft', image: 'x' }, { status: 'live' }], [{}, {}]);
  assert.deepEqual(counts, { projects: 1, clients: 2 });
  const shown = visibleImpact([
    { kind: 'projects', show: true, value: '999' },
    { kind: 'clients', show: false },
    { kind: 'views', show: false, value: '20M+' },
    { kind: 'identities', show: true, value: '' },
  ], counts);
  assert.deepEqual(shown.map((x) => x.value), ['1']);
});
