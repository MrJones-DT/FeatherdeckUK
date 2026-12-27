import test from 'node:test';
import assert from 'node:assert/strict';
import { CORVIDS } from '../data/corvids';
import { GARDEN_BIRDS } from '../data/gardenBirds';
import { RAPTOR_FAMILIES, RAPTOR_SHEETS } from '../data/raptors';
import { RAPTOR_FIB_BANK, RAPTOR_SPECIES, RAPTOR_SPECIES_BY_ID } from '../data/raptorSpecies';
import {
  ALL_CATEGORIES,
  ALL_RAPTOR_CATEGORIES,
  createFibGame,
  createFibRound,
  createGardenEggGame,
  createGardenFeedGame,
  createGardenFibGame,
  createGardenSwipeGame,
  createHeadsGame,
  createHeadsRound,
  createOddOneOutGame,
  createOddOneOutRound,
  createRaptorFibGame,
  createRaptorFlightSpotGame,
  createRaptorOddOneOutGame,
  createRaptorSwipeGame,
  createRaptorSwipeRound,
  createSwipeGame,
  createSwipeRound,
  createWingspanGame,
  createWingspanRound,
  evaluateSwipeAnswer,
  FIB_ROUNDS_COUNT,
  FLIGHT_SPOT_ROUNDS_COUNT,
  GARDEN_EGG_ROUNDS_COUNT,
  GARDEN_FEED_ROUNDS_COUNT,
  GARDEN_FIB_ROUNDS_COUNT,
  GARDEN_SWIPE_ROUNDS_COUNT,
  getFlightSpotPoints,
  getMultiGuessPoints,
  getRaptorCardClue,
  getSpritePosition,
  HEADS_ROUNDS_COUNT,
  ODD_ROUNDS_COUNT,
  RAPTOR_FIB_ROUNDS_COUNT,
  SWIPE_ROUNDS_COUNT,
  WINGSPAN_ROUNDS_COUNT,
} from './rules';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('getSpritePosition maps 4x2 grid corners accurately', () => {
  assert.equal(getSpritePosition(0, 0), '0.0000% 0.0000%');
  assert.equal(getSpritePosition(3, 0), '100.0000% 0.0000%');
  assert.equal(getSpritePosition(0, 1), '0.0000% 100.0000%');
  assert.equal(getSpritePosition(3, 1), '100.0000% 100.0000%');
});

test('Swipe round has 5 distinct categories and 1 to 3 wrong birds', () => {
  const rng = makeSeededRng(42);
  for (let i = 0; i < 40; i += 1) {
    const target = CORVIDS[i % CORVIDS.length];
    const round = createSwipeRound(target.id, CORVIDS, i + 1, rng);
    assert.equal(round.cards.length, 5);
    const categories = new Set(round.cards.map((c) => c.category));
    assert.equal(categories.size, 5);
    const wrongCards = round.cards.filter((c) => !c.isMatch);
    assert.ok(wrongCards.length >= 1 && wrongCards.length <= 3, `Expected 1-3 wrong, got ${wrongCards.length}`);
    for (const c of wrongCards) {
      assert.notEqual(c.birdId, target.id);
    }
    for (const c of round.cards.filter((x) => x.isMatch)) {
      assert.equal(c.birdId, target.id);
    }
  }
});

test('Swipe game creates 5 rounds with 5 distinct birds', () => {
  const game = createSwipeGame(CORVIDS, makeSeededRng(7));
  assert.equal(game.length, SWIPE_ROUNDS_COUNT);
  const targets = new Set(game.map((r) => r.targetBirdId));
  assert.equal(targets.size, 5);
});

test('Swipe scoring awards +10 first try, -5 wrong, 0 on second try', () => {
  assert.deepEqual(evaluateSwipeAnswer(true, true, false), {
    isCorrect: true,
    pointsDelta: 10,
    advance: true,
  });
  assert.deepEqual(evaluateSwipeAnswer(false, false, false), {
    isCorrect: true,
    pointsDelta: 10,
    advance: true,
  });
  assert.deepEqual(evaluateSwipeAnswer(true, false, false), {
    isCorrect: false,
    pointsDelta: -5,
    advance: false,
  });
  assert.deepEqual(evaluateSwipeAnswer(true, true, true), {
    isCorrect: true,
    pointsDelta: 0,
    advance: true,
  });
});

test('Odd one out round has 3 target cards, 1 odd card, and 4 unique categories', () => {
  const rng = makeSeededRng(101);
  for (let i = 0; i < 40; i += 1) {
    const target = CORVIDS[i % CORVIDS.length];
    const round = createOddOneOutRound(target.id, CORVIDS, i + 1, rng);
    assert.equal(round.cards.length, 4);
    const categories = new Set(round.cards.map((c) => c.category));
    assert.equal(categories.size, 4, 'Odd one out must have 4 distinct categories');
    const oddCards = round.cards.filter((c) => c.isOddOneOut);
    assert.equal(oddCards.length, 1);
    assert.notEqual(oddCards[0].birdId, target.id);
    const targetCards = round.cards.filter((c) => !c.isOddOneOut);
    assert.equal(targetCards.length, 3);
    assert.ok(targetCards.every((c) => c.birdId === target.id));
  }
});

test('Odd one out game has 15 rounds with no immediate repeat', () => {
  const game = createOddOneOutGame(CORVIDS, makeSeededRng(99));
  assert.equal(game.length, ODD_ROUNDS_COUNT);
  for (let i = 1; i < game.length; i += 1) {
    assert.notEqual(game[i].targetBirdId, game[i - 1].targetBirdId);
  }
});

test('Multi-guess scoring awards 10, 5, 2, 0', () => {
  assert.equal(getMultiGuessPoints(0), 10);
  assert.equal(getMultiGuessPoints(1), 5);
  assert.equal(getMultiGuessPoints(2), 2);
  assert.equal(getMultiGuessPoints(3), 0);
});

test('Find the fib round uses 2 real learn facts and 1 fib, shuffled across 8 rounds', () => {
  const rng = makeSeededRng(555);
  const game = createFibGame(CORVIDS, rng);
  assert.equal(game.length, FIB_ROUNDS_COUNT);
  const birdIds = new Set(game.map((r) => r.birdId));
  assert.equal(birdIds.size, 8);

  const fibPositions = new Set<number>();
  for (let i = 0; i < 30; i += 1) {
    const bird = CORVIDS[i % CORVIDS.length];
    const round = createFibRound(bird, i + 1, rng);
    assert.equal(round.options.length, 3);
    const fibIndex = round.options.findIndex((o) => o.isFib);
    assert.notEqual(fibIndex, -1);
    fibPositions.add(fibIndex);
    assert.ok(bird.fibs.includes(round.options[fibIndex].text));
    const allLearnFacts = ALL_CATEGORIES.map((c) => bird.cards[c].fact);
    const truths = round.options.filter((o) => !o.isFib);
    assert.equal(truths.length, 2);
    assert.notEqual(truths[0].text, truths[1].text);
    for (const t of truths) {
      assert.ok(allLearnFacts.includes(t.text));
    }
  }
  assert.equal(fibPositions.size, 3, 'Fib should appear in all 3 positions over multiple rounds');
});

test('Heads, not tails game has 8 distinct birds and 4 unique choices per round', () => {
  const rng = makeSeededRng(321);
  const game = createHeadsGame(CORVIDS, rng);
  assert.equal(game.length, HEADS_ROUNDS_COUNT);
  assert.equal(new Set(game.map((r) => r.targetBirdId)).size, 8);

  const positions = new Set<number>();
  for (let i = 0; i < 32; i += 1) {
    const target = CORVIDS[i % CORVIDS.length];
    const round = createHeadsRound(target, CORVIDS, i + 1, rng);
    assert.equal(round.options.length, 4);
    assert.equal(new Set(round.options.map((o) => o.birdId)).size, 4);
    const correctIdx = round.options.findIndex((o) => o.isCorrect);
    assert.notEqual(correctIdx, -1);
    assert.equal(round.options[correctIdx].birdId, target.id);
    positions.add(correctIdx);
  }
  assert.equal(positions.size, 4, 'Correct answer should appear across all 4 slots');
});

test('Wingspan game has 8 distinct birds and 4 unique wingspan cards per round', () => {
  const rng = makeSeededRng(654);
  const game = createWingspanGame(CORVIDS, rng);
  assert.equal(game.length, WINGSPAN_ROUNDS_COUNT);
  assert.equal(new Set(game.map((r) => r.targetBirdId)).size, 8);

  const positions = new Set<number>();
  for (let i = 0; i < 32; i += 1) {
    const target = CORVIDS[i % CORVIDS.length];
    const round = createWingspanRound(target, CORVIDS, i + 1, rng);
    assert.equal(round.cards.length, 4);
    assert.equal(new Set(round.cards.map((c) => c.birdId)).size, 4);
    const correctIdx = round.cards.findIndex((c) => c.isCorrect);
    assert.notEqual(correctIdx, -1);
    assert.equal(round.cards[correctIdx].birdId, target.id);
    positions.add(correctIdx);
  }
  assert.equal(positions.size, 4, 'Correct wingspan card should appear across all 4 slots');
});

test('RAPTOR_SHEETS follows Learn order: body, head, feet, silhouette, flightColour', () => {
  assert.deepEqual(
    RAPTOR_SHEETS.map((s) => s.category),
    ['body', 'head', 'feet', 'silhouette', 'flightColour'],
  );
  assert.deepEqual(ALL_RAPTOR_CATEGORIES, ['body', 'head', 'feet', 'silhouette', 'flightColour']);
});

test('Raptor Swipe round has 5 distinct categories and 1 to 3 impostor cards', () => {
  const rng = makeSeededRng(777);
  for (let i = 0; i < 40; i += 1) {
    const target = RAPTOR_FAMILIES[i % RAPTOR_FAMILIES.length];
    const round = createRaptorSwipeRound(target.id, RAPTOR_FAMILIES, i + 1, rng);
    assert.equal(round.cards.length, 5);
    assert.equal(new Set(round.cards.map((c) => c.category)).size, 5);
    const wrongCards = round.cards.filter((c) => !c.isMatch);
    assert.ok(wrongCards.length >= 1 && wrongCards.length <= 3);
    for (const c of wrongCards) assert.notEqual(c.familyId, target.id);
    for (const c of round.cards.filter((x) => x.isMatch)) assert.equal(c.familyId, target.id);
  }
});

test('Raptor Swipe game selects 5 distinct families', () => {
  const game = createRaptorSwipeGame(RAPTOR_FAMILIES, makeSeededRng(888));
  assert.equal(game.length, SWIPE_ROUNDS_COUNT);
  assert.equal(new Set(game.map((r) => r.targetFamilyId)).size, 5);
});

test('getRaptorCardClue returns clues only for head and feet and never names the family', () => {
  for (const fam of RAPTOR_FAMILIES) {
    const headClue = getRaptorCardClue(fam, 'head');
    const feetClue = getRaptorCardClue(fam, 'feet');
    assert.ok(headClue && headClue.length > 5);
    assert.ok(feetClue && feetClue.length > 5);
    assert.ok(!headClue.toLowerCase().includes(fam.name.toLowerCase()));
    assert.ok(!headClue.toLowerCase().includes(fam.exampleSpecies.toLowerCase()));
    assert.ok(!feetClue.toLowerCase().includes(fam.name.toLowerCase()));
    assert.ok(!feetClue.toLowerCase().includes(fam.exampleSpecies.toLowerCase()));
    assert.equal(getRaptorCardClue(fam, 'silhouette'), null);
    assert.equal(getRaptorCardClue(fam, 'body'), null);
    assert.equal(getRaptorCardClue(fam, 'flightColour'), null);
  }
});

test('Raptor Odd One Out Family Mode has 15 rounds, 4 unique categories, and 1 outsider', () => {
  const game = createRaptorOddOneOutGame('family', RAPTOR_SPECIES, RAPTOR_FAMILIES, makeSeededRng(2026));
  assert.equal(game.length, ODD_ROUNDS_COUNT);
  for (let i = 0; i < game.length; i += 1) {
    const round = game[i];
    assert.equal(round.cards.length, 4);
    assert.equal(new Set(round.cards.map((c) => c.category)).size, 4);
    const oddCards = round.cards.filter((c) => c.isOddOneOut);
    assert.equal(oddCards.length, 1);
    assert.notEqual(oddCards[0].familyId, round.targetFamilyId);
    const targetCards = round.cards.filter((c) => !c.isOddOneOut);
    assert.equal(targetCards.length, 3);
    assert.ok(targetCards.every((c) => c.familyId === round.targetFamilyId));
    if (i > 0) {
      assert.notEqual(round.targetFamilyId, game[i - 1].targetFamilyId);
    }
  }
});

test('Raptor Odd One Out Lookalike Mode covers all 8 families with 2, 3, or 4 cards on the same angle', () => {
  const game = createRaptorOddOneOutGame('lookalike', RAPTOR_SPECIES, RAPTOR_FAMILIES, makeSeededRng(3030));
  assert.equal(game.length, ODD_ROUNDS_COUNT);
  const seenFamilies = new Set<string>();
  for (let i = 0; i < game.length; i += 1) {
    const round = game[i];
    seenFamilies.add(round.targetFamilyId);
    const availableCount = RAPTOR_SPECIES.filter((s) => s.familyId === round.targetFamilyId).length;
    const expectedFamilyCards = Math.min(3, availableCount);
    assert.equal(round.cards.length, expectedFamilyCards + 1);
    assert.ok(round.cards.length >= 2 && round.cards.length <= 4);
    assert.equal(new Set(round.cards.map((c) => c.speciesId)).size, round.cards.length);
    assert.equal(new Set(round.cards.map((c) => c.category)).size, 1);
    const oddCards = round.cards.filter((c) => c.isOddOneOut);
    assert.equal(oddCards.length, 1);
    assert.notEqual(oddCards[0].familyId, round.targetFamilyId);
    const familyCards = round.cards.filter((c) => !c.isOddOneOut);
    assert.equal(familyCards.length, expectedFamilyCards);
    assert.ok(familyCards.every((c) => c.familyId === round.targetFamilyId));
    if (i > 0) {
      assert.notEqual(round.targetFamilyId, game[i - 1].targetFamilyId);
    }
  }
  assert.equal(seenFamilies.size, RAPTOR_FAMILIES.length);
});

test('Raptor Find the Fib creates 15 unique rounds with valid species, 2 truths, and 1 fib', () => {
  const game = createRaptorFibGame(RAPTOR_FIB_BANK, makeSeededRng(4040));
  assert.equal(game.length, RAPTOR_FIB_ROUNDS_COUNT);
  assert.equal(new Set(game.map((r) => r.itemId)).size, RAPTOR_FIB_ROUNDS_COUNT);
  for (const round of game) {
    assert.ok(RAPTOR_SPECIES_BY_ID[round.speciesId]);
    assert.equal(round.options.length, 3);
    assert.equal(round.options.filter((o) => o.isFib).length, 1);
    assert.equal(round.options.filter((o) => !o.isFib).length, 2);
    assert.ok(round.correction.length > 5);
  }
});

test('Spot Raptors in Flight builds 16 unique rounds and skips species step for single-species families', () => {
  const game = createRaptorFlightSpotGame(RAPTOR_SPECIES, RAPTOR_FAMILIES, makeSeededRng(5050));
  assert.equal(game.length, FLIGHT_SPOT_ROUNDS_COUNT);
  assert.equal(new Set(game.map((r) => r.targetSpeciesId)).size, FLIGHT_SPOT_ROUNDS_COUNT);

  for (const round of game) {
    assert.equal(round.familyOptions.length, 4);
    assert.equal(new Set(round.familyOptions.map((o) => o.id)).size, 4);
    assert.equal(round.familyOptions.filter((o) => o.isCorrect).length, 1);
    const familySpecies = RAPTOR_SPECIES.filter((s) => s.familyId === round.targetFamilyId);
    if (familySpecies.length === 1) {
      assert.equal(round.requiresSpeciesStep, false);
      assert.equal(round.speciesOptions.length, 0);
    } else {
      assert.equal(round.requiresSpeciesStep, true);
      assert.equal(round.speciesOptions.length, familySpecies.length);
      assert.equal(round.speciesOptions.filter((o) => o.isCorrect).length, 1);
    }
  }
});

test('getFlightSpotPoints awards 10 max without clue and reduces points with colour clue', () => {
  assert.equal(getFlightSpotPoints(0, 'single', false), 10);
  assert.equal(getFlightSpotPoints(1, 'single', false), 5);
  assert.equal(getFlightSpotPoints(2, 'single', false), 2);
  assert.equal(getFlightSpotPoints(3, 'single', false), 0);
  assert.equal(getFlightSpotPoints(0, 'single', true), 5);
  assert.equal(getFlightSpotPoints(1, 'single', true), 3);

  assert.equal(getFlightSpotPoints(0, 'split', false), 5);
  assert.equal(getFlightSpotPoints(1, 'split', false), 3);
  assert.equal(getFlightSpotPoints(0, 'split', true), 3);
  assert.equal(getFlightSpotPoints(1, 'split', true), 2);
});

test('Garden Birds Swipe uses 24 random single body-card questions; Feed Me uses 2 food cards; Fib has no eggs', () => {
  const swipeGame = createGardenSwipeGame(GARDEN_BIRDS, makeSeededRng(6100));
  assert.equal(swipeGame.length, GARDEN_SWIPE_ROUNDS_COUNT);
  assert.equal(swipeGame.length, 24);
  assert.equal(new Set(swipeGame.map((q) => q.targetBirdId)).size, 24);
  for (const q of swipeGame) {
    assert.equal(q.category, 'body');
    if (q.isMatch) {
      assert.equal(q.shownBirdId, q.targetBirdId);
    } else {
      assert.notEqual(q.shownBirdId, q.targetBirdId);
    }
  }
  const matchCount = swipeGame.filter((q) => q.isMatch).length;
  assert.ok(matchCount >= 10 && matchCount <= 14);

  const feedGame = createGardenFeedGame(GARDEN_BIRDS, makeSeededRng(6200));
  assert.equal(feedGame.length, GARDEN_FEED_ROUNDS_COUNT);
  assert.equal(new Set(feedGame.map((r) => r.targetBirdId)).size, GARDEN_FEED_ROUNDS_COUNT);
  for (const round of feedGame) {
    assert.equal(round.options.length, 2);
    assert.equal(round.options.filter((o) => o.isCorrect).length, 1);
    assert.notEqual(round.options[0].foodBirdId, round.options[1].foodBirdId);
    assert.equal(round.options.find((o) => o.isCorrect)?.foodBirdId, round.targetBirdId);
  }

  const fibGame = createGardenFibGame(GARDEN_BIRDS, makeSeededRng(6300));
  assert.equal(fibGame.length, GARDEN_FIB_ROUNDS_COUNT);
  for (const round of fibGame) {
    assert.ok(round.cardCategory === 'body' || round.cardCategory === 'sex');
    assert.equal(round.options.length, 3);
    assert.equal(round.options.filter((o) => o.isFib).length, 1);
  }

  for (const bird of GARDEN_BIRDS) {
    assert.ok(bird.food.beakShape.length > 3);
    assert.ok(bird.food.beakExplanation.length > 10);
    assert.ok(bird.food.feedingTip.length > 10);
    assert.equal(bird.coolFacts.length, 3);
  }
});

test('Garden Birds Egg Game has 12 unique rounds with 3 unique choices each', () => {
  const eggGame = createGardenEggGame(GARDEN_BIRDS, makeSeededRng(6400));
  assert.equal(eggGame.length, GARDEN_EGG_ROUNDS_COUNT);
  assert.equal(new Set(eggGame.map((r) => r.targetBirdId)).size, GARDEN_EGG_ROUNDS_COUNT);
  for (const round of eggGame) {
    assert.equal(round.options.length, 3);
    assert.equal(new Set(round.options.map((o) => o.birdId)).size, 3);
    assert.equal(round.options.filter((o) => o.isCorrect).length, 1);
  }
});



