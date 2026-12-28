import test from 'node:test';
import assert from 'node:assert/strict';
import { getGoogleImagesUrl, IDENTIFIER_BIRDS } from '../data/identifierBirds.ts';
import {
  EMPTY_FILTERS,
  getFollowUpQuestions,
  identifyBirds,
} from './birdIdentifier.ts';

test('identifier database includes all 24 garden birds, 16 raptors, 8 corvids, and requested extras', () => {
  const garden = IDENTIFIER_BIRDS.filter((b) => b.deck === 'garden');
  const raptors = IDENTIFIER_BIRDS.filter((b) => b.deck === 'raptor');
  const corvids = IDENTIFIER_BIRDS.filter((b) => b.deck === 'corvid');

  assert.equal(garden.length, 24);
  assert.equal(raptors.length, 16);
  assert.equal(corvids.length, 8);
  assert.ok(IDENTIFIER_BIRDS.every((b) => (b.inApp ? Boolean(b.appBirdId && b.deck) : true)));

  const names = new Set(IDENTIFIER_BIRDS.map((b) => b.name));
  const mustInclude = [
    'Mute Swan',
    'Whooper Swan',
    'Canada Goose',
    'Greylag Goose',
    'Barnacle Goose',
    'Mallard',
    'Teal',
    'Wigeon',
    'Tufted Duck',
    'Mandarin Duck',
    'Shoveler',
    'Moorhen',
    'Coot',
    'Short-eared Owl',
    'Long-eared Owl',
    'Snowy Owl',
    'Kingfisher',
    'Grey Heron',
    'Great Crested Grebe',
    'Little Grebe',
    'Cormorant',
    'Pheasant',
    'Swallow',
    'House Martin',
    'Swift',
    'Chiffchaff',
    'Blackcap',
  ];
  for (const name of mustInclude) {
    assert.ok(names.has(name), `Missing required bird: ${name}`);
  }
});

test('matches Mute Swan first for large white river bird with orange beak', () => {
  const res = identifyBirds('large white bird on a river with an orange beak', EMPTY_FILTERS);
  assert.equal(res.isFallback, false);
  assert.equal(res.matches[0]?.bird.name, 'Mute Swan');
  assert.equal(res.matches[0]?.bird.inApp, false);
  assert.ok(res.matches[0]!.matchedReasons.length >= 2);
});

test('matches Nuthatch first for small brown/blue bird climbing down a tree trunk', () => {
  const res = identifyBirds('small brown bird climbing down a tree trunk', EMPTY_FILTERS);
  assert.equal(res.isFallback, false);
  assert.equal(res.matches[0]?.bird.name, 'Nuthatch');
  assert.equal(res.matches[0]?.bird.inApp, true);
  assert.equal(res.matches[0]?.bird.deck, 'garden');
});

test('matches Mallard first for bright green head on a duck', () => {
  const res = identifyBirds('bright green head on a duck', EMPTY_FILTERS);
  assert.equal(res.isFallback, false);
  assert.equal(res.matches[0]?.bird.name, 'Mallard');
});

test('handles typos gracefully via fuzzy matching', () => {
  const kestrelRes = identifyBirds('kestrl hovering', EMPTY_FILTERS);
  assert.equal(kestrelRes.matches[0]?.bird.name, 'Kestrel');

  const kingfisherRes = identifyBirds('kingfihser electric blue river', EMPTY_FILTERS);
  assert.equal(kingfisherRes.matches[0]?.bird.name, 'Kingfisher');
});

test('gracefully returns fallback birds for nonsense query', () => {
  const res = identifyBirds('zxqv plmnb', EMPTY_FILTERS);
  assert.equal(res.hasSignals, true);
  assert.equal(res.isFallback, true);
  assert.ok(res.matches.length >= 3);
});

test('follow-up questions genuinely split the remaining candidates', () => {
  const res = identifyBirds('brown bird', EMPTY_FILTERS);
  const candidates = res.matches.map((m) => m.bird);
  const questions = getFollowUpQuestions(candidates, EMPTY_FILTERS, 3);
  assert.ok(questions.length >= 2);
  for (const q of questions) {
    for (const opt of q.options) {
      assert.ok(opt.count > 0 && opt.count < candidates.length);
    }
  }
});

test('Google Images URL helper properly encodes UK bird search', () => {
  const url = getGoogleImagesUrl('Great Crested Grebe');
  assert.equal(
    url,
    'https://www.google.com/search?tbm=isch&q=Great%20Crested%20Grebe%20UK%20bird',
  );
});
