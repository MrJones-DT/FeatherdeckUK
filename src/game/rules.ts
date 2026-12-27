import { CARD_SHEETS, type BirdSpecies, type CardCategory } from '../data/corvids';
import { RAPTOR_SHEETS, type RaptorCategory, type RaptorFamily } from '../data/raptors';
import {
  RAPTOR_SPECIES_SHEETS,
  type RaptorFibItem,
  type RaptorSpecies,
  type RaptorSpeciesCategory,
} from '../data/raptorSpecies';
import type { GardenBird } from '../data/gardenBirds';

export type Rng = () => number;

export const ALL_CATEGORIES: CardCategory[] = CARD_SHEETS.map((s) => s.category);

/**
 * Returns CSS background-position percentage string for a 4-column x 2-row sprite sheet
 * using background-size: 400% 200%.
 */
export function getSpritePosition(col: number, row: number): string {
  const safeCol = Math.max(0, Math.min(3, col));
  const safeRow = Math.max(0, Math.min(1, row));
  const x = (safeCol / 3) * 100;
  const y = safeRow * 100;
  return `${x.toFixed(4)}% ${y.toFixed(4)}%`;
}

/**
 * Returns a deterministic organic card tilt angle of +3 or -3 degrees.
 */
export function getCardTilt(index: number): -3 | 3 {
  return index % 2 === 0 ? -3 : 3;
}

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(items: readonly T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

/* -------------------------------------------------------------------------- */
/* Game 2: Swipe, Right?                                                      */
/* -------------------------------------------------------------------------- */

export const SWIPE_ROUNDS_COUNT = 5;

export interface SwipeCardItem {
  id: string;
  birdId: string;
  category: CardCategory;
  isMatch: boolean;
}

export interface SwipeRound {
  roundNumber: number;
  targetBirdId: string;
  cards: SwipeCardItem[];
}

export function createSwipeRound(
  targetBirdId: string,
  allBirds: readonly BirdSpecies[],
  roundNumber = 1,
  rng: Rng = Math.random,
): SwipeRound {
  const others = allBirds.filter((b) => b.id !== targetBirdId);
  const categories = shuffleArray(ALL_CATEGORIES, rng);
  // Between 1 and 3 cards are NOT the correct bird
  const wrongCount = 1 + Math.floor(rng() * 3);
  const wrongCategories = new Set(categories.slice(0, wrongCount));

  const cards: SwipeCardItem[] = shuffleArray(ALL_CATEGORIES, rng).map((category) => {
    const isMatch = !wrongCategories.has(category);
    const birdId = isMatch ? targetBirdId : pickRandom(others, rng).id;
    return {
      id: `swipe-${roundNumber}-${category}-${birdId}`,
      birdId,
      category,
      isMatch,
    };
  });

  return {
    roundNumber,
    targetBirdId,
    cards,
  };
}

export function createSwipeGame(
  allBirds: readonly BirdSpecies[],
  rng: Rng = Math.random,
): SwipeRound[] {
  const chosenBirds = shuffleArray(allBirds, rng).slice(0, SWIPE_ROUNDS_COUNT);
  return chosenBirds.map((bird, idx) => createSwipeRound(bird.id, allBirds, idx + 1, rng));
}

export interface SwipeEvalResult {
  isCorrect: boolean;
  pointsDelta: number;
  advance: boolean;
}

/**
 * Swipe Right = Yes (swipedYes = true), Swipe Left = Nope (swipedYes = false).
 * Right first time: +10.
 * Wrong attempt: -5 and stays on card (player must swipe the right way).
 * Right after a wrong attempt: 0 points and advances.
 */
export function evaluateSwipeAnswer(
  isMatch: boolean,
  swipedYes: boolean,
  hadWrongAttempt: boolean,
): SwipeEvalResult {
  const isCorrect = isMatch === swipedYes;
  if (isCorrect) {
    return {
      isCorrect: true,
      pointsDelta: hadWrongAttempt ? 0 : 10,
      advance: true,
    };
  }
  return {
    isCorrect: false,
    pointsDelta: -5,
    advance: false,
  };
}

/* -------------------------------------------------------------------------- */
/* Game 3: Odd one out                                                        */
/* -------------------------------------------------------------------------- */

export const ODD_ROUNDS_COUNT = 15;

export interface OddOneOutCardItem {
  id: string;
  birdId: string;
  category: CardCategory;
  isOddOneOut: boolean;
}

export interface OddOneOutRound {
  roundNumber: number;
  targetBirdId: string;
  oddBirdId: string;
  cards: OddOneOutCardItem[];
}

/**
 * 3 cards from the target bird + 1 odd-one-out card from a different bird.
 * All 4 cards MUST come from 4 distinct categories (no duplicate head/feet/etc.).
 */
export function createOddOneOutRound(
  targetBirdId: string,
  allBirds: readonly BirdSpecies[],
  roundNumber = 1,
  rng: Rng = Math.random,
): OddOneOutRound {
  const others = allBirds.filter((b) => b.id !== targetBirdId);
  const selectedCategories = shuffleArray(ALL_CATEGORIES, rng).slice(0, 4);
  const oddCategory = selectedCategories[3];
  const oddBird = pickRandom(others, rng);

  const rawCards: OddOneOutCardItem[] = [
    ...selectedCategories.slice(0, 3).map((category) => ({
      id: `odd-${roundNumber}-${category}-${targetBirdId}`,
      birdId: targetBirdId,
      category,
      isOddOneOut: false,
    })),
    {
      id: `odd-${roundNumber}-${oddCategory}-${oddBird.id}`,
      birdId: oddBird.id,
      category: oddCategory,
      isOddOneOut: true,
    },
  ];

  return {
    roundNumber,
    targetBirdId,
    oddBirdId: oddBird.id,
    cards: shuffleArray(rawCards, rng),
  };
}

export function createOddOneOutGame(
  allBirds: readonly BirdSpecies[],
  rng: Rng = Math.random,
): OddOneOutRound[] {
  const rounds: OddOneOutRound[] = [];
  let prevBirdId: string | null = null;
  let pool: BirdSpecies[] = [];

  for (let i = 0; i < ODD_ROUNDS_COUNT; i += 1) {
    if (pool.length === 0) {
      pool = shuffleArray(allBirds, rng);
      if (pool[0]?.id === prevBirdId && pool.length > 1) {
        [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
      }
    }
    const target = pool.shift()!;
    prevBirdId = target.id;
    rounds.push(createOddOneOutRound(target.id, allBirds, i + 1, rng));
  }

  return rounds;
}

/**
 * Shared scoring for Odd one out & Find the fib:
 * 1st guess (0 prior wrong): 10 pts
 * 2nd guess (1 prior wrong): 5 pts
 * 3rd guess (2 prior wrong): 2 pts
 * 4th guess (3+ prior wrong): 0 pts
 */
export function getMultiGuessPoints(wrongAttemptsSoFar: number): number {
  if (wrongAttemptsSoFar <= 0) return 10;
  if (wrongAttemptsSoFar === 1) return 5;
  if (wrongAttemptsSoFar === 2) return 2;
  return 0;
}

/* -------------------------------------------------------------------------- */
/* Game 4: Find the fib                                                       */
/* -------------------------------------------------------------------------- */

export const FIB_ROUNDS_COUNT = 8;

export interface FibOption {
  id: string;
  text: string;
  isFib: boolean;
}

export interface FibRound {
  roundNumber: number;
  birdId: string;
  options: FibOption[];
}

export function createFibRound(
  bird: BirdSpecies,
  roundNumber = 1,
  rng: Rng = Math.random,
): FibRound {
  const trueFacts = ALL_CATEGORIES.map((cat) => bird.cards[cat].fact);
  const chosenFacts = shuffleArray(trueFacts, rng).slice(0, 2);
  const chosenFib = pickRandom(bird.fibs, rng);

  const rawOptions: FibOption[] = [
    { id: `fib-${roundNumber}-t1`, text: chosenFacts[0], isFib: false },
    { id: `fib-${roundNumber}-t2`, text: chosenFacts[1], isFib: false },
    { id: `fib-${roundNumber}-f`, text: chosenFib, isFib: true },
  ];

  return {
    roundNumber,
    birdId: bird.id,
    options: shuffleArray(rawOptions, rng),
  };
}

export function createFibGame(
  allBirds: readonly BirdSpecies[],
  rng: Rng = Math.random,
): FibRound[] {
  const chosen = shuffleArray(allBirds, rng).slice(0, FIB_ROUNDS_COUNT);
  return chosen.map((bird, idx) => createFibRound(bird, idx + 1, rng));
}

/* -------------------------------------------------------------------------- */
/* Game: Heads, not tails                                                     */
/* -------------------------------------------------------------------------- */

export const HEADS_ROUNDS_COUNT = 8;

export interface HeadsOption {
  id: string;
  birdId: string;
  label: string;
  isCorrect: boolean;
}

export interface HeadsRound {
  roundNumber: number;
  targetBirdId: string;
  options: HeadsOption[];
}

export function createHeadsRound(
  targetBird: BirdSpecies,
  allBirds: readonly BirdSpecies[],
  roundNumber = 1,
  rng: Rng = Math.random,
): HeadsRound {
  const distractors = shuffleArray(
    allBirds.filter((b) => b.id !== targetBird.id),
    rng,
  ).slice(0, 3);

  const rawOptions: HeadsOption[] = [
    {
      id: `heads-${roundNumber}-${targetBird.id}`,
      birdId: targetBird.id,
      label: targetBird.name,
      isCorrect: true,
    },
    ...distractors.map((bird) => ({
      id: `heads-${roundNumber}-${bird.id}`,
      birdId: bird.id,
      label: bird.name,
      isCorrect: false,
    })),
  ];

  return {
    roundNumber,
    targetBirdId: targetBird.id,
    options: shuffleArray(rawOptions, rng),
  };
}

export function createHeadsGame(
  allBirds: readonly BirdSpecies[],
  rng: Rng = Math.random,
): HeadsRound[] {
  const chosen = shuffleArray(allBirds, rng).slice(0, HEADS_ROUNDS_COUNT);
  return chosen.map((bird, idx) => createHeadsRound(bird, allBirds, idx + 1, rng));
}

/* -------------------------------------------------------------------------- */
/* Game: Wingspan                                                             */
/* -------------------------------------------------------------------------- */

export const WINGSPAN_ROUNDS_COUNT = 8;

export interface WingspanCardItem {
  id: string;
  birdId: string;
  isCorrect: boolean;
}

export interface WingspanRound {
  roundNumber: number;
  targetBirdId: string;
  cards: WingspanCardItem[];
}

export function createWingspanRound(
  targetBird: BirdSpecies,
  allBirds: readonly BirdSpecies[],
  roundNumber = 1,
  rng: Rng = Math.random,
): WingspanRound {
  const distractors = shuffleArray(
    allBirds.filter((b) => b.id !== targetBird.id),
    rng,
  ).slice(0, 3);

  const rawCards: WingspanCardItem[] = [
    {
      id: `span-${roundNumber}-${targetBird.id}`,
      birdId: targetBird.id,
      isCorrect: true,
    },
    ...distractors.map((bird) => ({
      id: `span-${roundNumber}-${bird.id}`,
      birdId: bird.id,
      isCorrect: false,
    })),
  ];

  return {
    roundNumber,
    targetBirdId: targetBird.id,
    cards: shuffleArray(rawCards, rng),
  };
}

export function createWingspanGame(
  allBirds: readonly BirdSpecies[],
  rng: Rng = Math.random,
): WingspanRound[] {
  const chosen = shuffleArray(allBirds, rng).slice(0, WINGSPAN_ROUNDS_COUNT);
  return chosen.map((bird, idx) => createWingspanRound(bird, allBirds, idx + 1, rng));
}

export interface GameSummary {
  gameTitle: string;
  score: number;
  maxScore: number;
  incorrectCount: number;
  practiseBirdIds: string[];
  strongBirdIds?: string[];
  deck?: 'corvids' | 'raptors' | 'raptor-species' | 'garden';
}

/* -------------------------------------------------------------------------- */
/* Raptors Game: Swipe, Right? (Family Edition)                               */
/* -------------------------------------------------------------------------- */

export const ALL_RAPTOR_CATEGORIES: RaptorCategory[] = RAPTOR_SHEETS.map((s) => s.category);

export interface RaptorSwipeCardItem {
  id: string;
  familyId: string;
  category: RaptorCategory;
  isMatch: boolean;
}

export interface RaptorSwipeRound {
  roundNumber: number;
  targetFamilyId: string;
  cards: RaptorSwipeCardItem[];
}

export function createRaptorSwipeRound(
  targetFamilyId: string,
  allFamilies: readonly RaptorFamily[],
  roundNumber = 1,
  rng: Rng = Math.random,
): RaptorSwipeRound {
  const others = allFamilies.filter((f) => f.id !== targetFamilyId);
  const categories = shuffleArray(ALL_RAPTOR_CATEGORIES, rng);
  // Between 1 and 3 cards do NOT belong to the named family
  const wrongCount = 1 + Math.floor(rng() * 3);
  const wrongCategories = new Set(categories.slice(0, wrongCount));

  const cards: RaptorSwipeCardItem[] = shuffleArray(ALL_RAPTOR_CATEGORIES, rng).map((category) => {
    const isMatch = !wrongCategories.has(category);
    const familyId = isMatch ? targetFamilyId : pickRandom(others, rng).id;
    return {
      id: `raptor-swipe-${roundNumber}-${category}-${familyId}`,
      familyId,
      category,
      isMatch,
    };
  });

  return {
    roundNumber,
    targetFamilyId,
    cards,
  };
}

export function createRaptorSwipeGame(
  allFamilies: readonly RaptorFamily[],
  rng: Rng = Math.random,
): RaptorSwipeRound[] {
  const chosen = shuffleArray(allFamilies, rng).slice(0, SWIPE_ROUNDS_COUNT);
  return chosen.map((fam, idx) => createRaptorSwipeRound(fam.id, allFamilies, idx + 1, rng));
}

/**
 * Returns the short visual clue line for Head/Beak or Feet/Talons cards
 * describing the ACTUAL bird shown on that card (even when it is a "Nope" impostor).
 * Returns null for silhouette, body, and flightColour cards.
 */
export function getRaptorCardClue(
  family: RaptorFamily,
  category: RaptorCategory,
): string | null {
  if (category === 'head') return family.clues.head;
  if (category === 'feet') return family.clues.feet;
  return null;
}

/* -------------------------------------------------------------------------- */
/* Raptors Game 3: Odd One Out (Family Mode & Lookalike Mode)                 */
/* -------------------------------------------------------------------------- */

export const ALL_RAPTOR_SPECIES_CATEGORIES: RaptorSpeciesCategory[] =
  RAPTOR_SPECIES_SHEETS.map((s) => s.category);

export type RaptorOddMode = 'family' | 'lookalike';

export interface RaptorOddCardItem {
  id: string;
  speciesId: string;
  familyId: string;
  category: RaptorSpeciesCategory;
  isOddOneOut: boolean;
}

export interface RaptorOddRound {
  roundNumber: number;
  mode: RaptorOddMode;
  targetFamilyId: string;
  oddSpeciesId: string;
  sharedCategory?: RaptorSpeciesCategory;
  cards: RaptorOddCardItem[];
}

/**
 * Family Mode: 3 cards from the target family (mixing species when >1 exist)
 * and 1 card from a lookalike family. All 4 cards use 4 distinct body-part categories.
 */
export function createRaptorOddFamilyRound(
  targetFamilyId: string,
  allSpecies: readonly RaptorSpecies[],
  roundNumber = 1,
  rng: Rng = Math.random,
): RaptorOddRound {
  const familyMembers = allSpecies.filter((s) => s.familyId === targetFamilyId);
  const lookalikeIds = new Set(familyMembers.flatMap((s) => s.lookalikeFamilyIds));
  const preferredOthers = allSpecies.filter(
    (s) => s.familyId !== targetFamilyId && lookalikeIds.has(s.familyId),
  );
  const otherPool =
    preferredOthers.length > 0
      ? preferredOthers
      : allSpecies.filter((s) => s.familyId !== targetFamilyId);

  const selectedCategories = shuffleArray(ALL_RAPTOR_SPECIES_CATEGORIES, rng);
  const targetCategories = selectedCategories.slice(0, 3);
  const oddCategory = selectedCategories[3];

  const chosenMembers: RaptorSpecies[] = [];
  const shuffledMembers = shuffleArray(familyMembers, rng);
  for (let i = 0; i < 3; i += 1) {
    chosenMembers.push(shuffledMembers[i % shuffledMembers.length]);
  }
  const oddBird = pickRandom(otherPool, rng);

  const rawCards: RaptorOddCardItem[] = [
    ...targetCategories.map((category, idx) => ({
      id: `rodd-fam-${roundNumber}-${category}-${chosenMembers[idx].id}-${idx}`,
      speciesId: chosenMembers[idx].id,
      familyId: chosenMembers[idx].familyId,
      category,
      isOddOneOut: false,
    })),
    {
      id: `rodd-fam-${roundNumber}-${oddCategory}-${oddBird.id}-odd`,
      speciesId: oddBird.id,
      familyId: oddBird.familyId,
      category: oddCategory,
      isOddOneOut: true,
    },
  ];

  return {
    roundNumber,
    mode: 'family',
    targetFamilyId,
    oddSpeciesId: oddBird.id,
    cards: shuffleArray(rawCards, rng),
  };
}

/**
 * Lookalike Mode (Harder): uses up to 3 distinct birds from the target family
 * (3 for Falcons/Owls, 2 for True Hawks/Eagles/Harriers, 1 for Buzzards/Kites/Osprey)
 * + 1 outsider from a different family, all compared on the same angle.
 */
export function createRaptorOddLookalikeRound(
  targetFamilyId: string,
  allSpecies: readonly RaptorSpecies[],
  roundNumber = 1,
  rng: Rng = Math.random,
): RaptorOddRound {
  const familyMembers = shuffleArray(
    allSpecies.filter((s) => s.familyId === targetFamilyId),
    rng,
  ).slice(0, 3);
  const lookalikeIds = new Set(familyMembers.flatMap((s) => s.lookalikeFamilyIds));
  const preferredOthers = allSpecies.filter(
    (s) => s.familyId !== targetFamilyId && lookalikeIds.has(s.familyId),
  );
  const otherPool =
    preferredOthers.length > 0
      ? preferredOthers
      : allSpecies.filter((s) => s.familyId !== targetFamilyId);
  const oddBird = pickRandom(otherPool, rng);
  const sharedCategory = pickRandom(ALL_RAPTOR_SPECIES_CATEGORIES, rng);

  const rawCards: RaptorOddCardItem[] = [
    ...familyMembers.map((sp) => ({
      id: `rodd-look-${roundNumber}-${sharedCategory}-${sp.id}`,
      speciesId: sp.id,
      familyId: sp.familyId,
      category: sharedCategory,
      isOddOneOut: false,
    })),
    {
      id: `rodd-look-${roundNumber}-${sharedCategory}-${oddBird.id}-odd`,
      speciesId: oddBird.id,
      familyId: oddBird.familyId,
      category: sharedCategory,
      isOddOneOut: true,
    },
  ];

  return {
    roundNumber,
    mode: 'lookalike',
    targetFamilyId,
    oddSpeciesId: oddBird.id,
    sharedCategory,
    cards: shuffleArray(rawCards, rng),
  };
}

export function createRaptorOddOneOutGame(
  mode: RaptorOddMode,
  allSpecies: readonly RaptorSpecies[],
  allFamilies: readonly RaptorFamily[],
  rng: Rng = Math.random,
): RaptorOddRound[] {
  const rounds: RaptorOddRound[] = [];

  if (mode === 'lookalike') {
    const eligibleFamilies = allFamilies.filter(
      (fam) => allSpecies.filter((s) => s.familyId === fam.id).length >= 1,
    );
    let prevFamilyId: string | null = null;
    let pool: RaptorFamily[] = [];
    for (let i = 0; i < ODD_ROUNDS_COUNT; i += 1) {
      if (pool.length === 0) {
        pool = shuffleArray(eligibleFamilies, rng);
        if (pool[0]?.id === prevFamilyId && pool.length > 1) {
          [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
        }
      }
      const target = pool.shift()!;
      prevFamilyId = target.id;
      rounds.push(createRaptorOddLookalikeRound(target.id, allSpecies, i + 1, rng));
    }
    return rounds;
  }

  let prevFamilyId: string | null = null;
  let pool: RaptorFamily[] = [];
  for (let i = 0; i < ODD_ROUNDS_COUNT; i += 1) {
    if (pool.length === 0) {
      pool = shuffleArray(allFamilies, rng);
      if (pool[0]?.id === prevFamilyId && pool.length > 1) {
        [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
      }
    }
    const target = pool.shift()!;
    prevFamilyId = target.id;
    rounds.push(createRaptorOddFamilyRound(target.id, allSpecies, i + 1, rng));
  }
  return rounds;
}

/* -------------------------------------------------------------------------- */
/* Raptors Game 4: Find the Fib (15 rounds, 10/5/2 scoring)                   */
/* -------------------------------------------------------------------------- */

export const RAPTOR_FIB_ROUNDS_COUNT = 15;

export interface RaptorFibOption {
  id: string;
  text: string;
  isFib: boolean;
}

export interface RaptorFibRound {
  roundNumber: number;
  itemId: string;
  speciesId: string;
  heading: string;
  subtitle: string;
  correction: string;
  options: RaptorFibOption[];
}

export function createRaptorFibRound(
  item: RaptorFibItem,
  roundNumber = 1,
  rng: Rng = Math.random,
): RaptorFibRound {
  const rawOptions: RaptorFibOption[] = [
    { id: `rfib-${roundNumber}-t1`, text: item.trueFacts[0], isFib: false },
    { id: `rfib-${roundNumber}-t2`, text: item.trueFacts[1], isFib: false },
    { id: `rfib-${roundNumber}-f`, text: item.fib, isFib: true },
  ];
  return {
    roundNumber,
    itemId: item.id,
    speciesId: item.speciesId,
    heading: item.heading,
    subtitle: item.subtitle,
    correction: item.correction,
    options: shuffleArray(rawOptions, rng),
  };
}

export function createRaptorFibGame(
  bank: readonly RaptorFibItem[],
  rng: Rng = Math.random,
): RaptorFibRound[] {
  const chosen = shuffleArray(bank, rng).slice(0, RAPTOR_FIB_ROUNDS_COUNT);
  return chosen.map((item, idx) => createRaptorFibRound(item, idx + 1, rng));
}

/* -------------------------------------------------------------------------- */
/* Raptors Game: Spot Raptors in Flight                                       */
/* -------------------------------------------------------------------------- */

export const FLIGHT_SPOT_ROUNDS_COUNT = 16;

export interface FlightSpotFamilyOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface FlightSpotSpeciesOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface RaptorFlightSpotRound {
  roundNumber: number;
  targetSpeciesId: string;
  targetFamilyId: string;
  requiresSpeciesStep: boolean;
  familyOptions: FlightSpotFamilyOption[];
  speciesOptions: FlightSpotSpeciesOption[];
}

export function createRaptorFlightSpotRound(
  targetSpecies: RaptorSpecies,
  allSpecies: readonly RaptorSpecies[],
  allFamilies: readonly RaptorFamily[],
  roundNumber = 1,
  rng: Rng = Math.random,
): RaptorFlightSpotRound {
  const targetFamily = allFamilies.find((f) => f.id === targetSpecies.familyId)!;
  const distractorFamilies = shuffleArray(
    allFamilies.filter((f) => f.id !== targetSpecies.familyId),
    rng,
  ).slice(0, 3);

  const familyOptions = shuffleArray<FlightSpotFamilyOption>(
    [
      { id: targetFamily.id, label: targetFamily.name, isCorrect: true },
      ...distractorFamilies.map((f) => ({ id: f.id, label: f.name, isCorrect: false })),
    ],
    rng,
  );

  const familySpecies = allSpecies.filter((s) => s.familyId === targetSpecies.familyId);
  const requiresSpeciesStep = familySpecies.length > 1;
  const speciesOptions = requiresSpeciesStep
    ? shuffleArray<FlightSpotSpeciesOption>(
        familySpecies.map((s) => ({
          id: s.id,
          label: s.name,
          isCorrect: s.id === targetSpecies.id,
        })),
        rng,
      )
    : [];

  return {
    roundNumber,
    targetSpeciesId: targetSpecies.id,
    targetFamilyId: targetSpecies.familyId,
    requiresSpeciesStep,
    familyOptions,
    speciesOptions,
  };
}

export function createRaptorFlightSpotGame(
  allSpecies: readonly RaptorSpecies[],
  allFamilies: readonly RaptorFamily[],
  rng: Rng = Math.random,
): RaptorFlightSpotRound[] {
  const chosen = shuffleArray(allSpecies, rng).slice(0, FLIGHT_SPOT_ROUNDS_COUNT);
  return chosen.map((sp, idx) =>
    createRaptorFlightSpotRound(sp, allSpecies, allFamilies, idx + 1, rng),
  );
}

/**
 * Scoring for Spot Raptors in Flight (10 pts max per round):
 * - Single-species family (Kites, Buzzards, Osprey): 10 / 5 / 2 / 0 (with clue: 5 / 3 / 1 / 0)
 * - Multi-species family (2 stages): each stage awards 5 / 3 / 1 / 0 (with clue: 3 / 2 / 1 / 0)
 */
export function getFlightSpotPoints(
  wrongAttemptsSoFar: number,
  stage: 'single' | 'split',
  usedClue: boolean,
): number {
  const base =
    stage === 'single'
      ? wrongAttemptsSoFar <= 0
        ? 10
        : wrongAttemptsSoFar === 1
          ? 5
          : wrongAttemptsSoFar === 2
            ? 2
            : 0
      : wrongAttemptsSoFar <= 0
        ? 5
        : wrongAttemptsSoFar === 1
          ? 3
          : wrongAttemptsSoFar === 2
            ? 1
            : 0;

  return usedClue ? Math.ceil(base / 2) : base;
}

/* -------------------------------------------------------------------------- */
/* Birds in Your Garden (24 UK Species)                                       */
/* Swipe, Odd One Out, and Find the Fib NEVER use eggs.                       */
/* -------------------------------------------------------------------------- */

export const GARDEN_SWIPE_ROUNDS_COUNT = 24;
export const GARDEN_FEED_ROUNDS_COUNT = 12;
export const GARDEN_FIB_ROUNDS_COUNT = 12;
export const GARDEN_EGG_ROUNDS_COUNT = 12;

export type GardenQuizCategory = 'body' | 'sex';

export interface GardenSwipeQuestion {
  id: string;
  roundNumber: number;
  targetBirdId: string;
  shownBirdId: string;
  category: 'body';
  isMatch: boolean;
}

/**
 * 1 question per garden bird (all 24 birds in random order), body cards only.
 * Half are true matches, half show a plausible lookalike impostor body card.
 */
export function createGardenSwipeGame(
  allBirds: readonly GardenBird[],
  rng: Rng = Math.random,
): GardenSwipeQuestion[] {
  const shuffled = shuffleArray(allBirds, rng).slice(0, GARDEN_SWIPE_ROUNDS_COUNT);
  const matchFlags = shuffleArray(
    shuffled.map((_, idx) => idx < Math.floor(shuffled.length / 2)),
    rng,
  );

  return shuffled.map((targetBird, idx) => {
    const isMatch = matchFlags[idx];
    const preferred = allBirds.filter(
      (b) => b.id !== targetBird.id && targetBird.lookalikeBirdIds.includes(b.id),
    );
    const others =
      preferred.length > 0 ? preferred : allBirds.filter((b) => b.id !== targetBird.id);
    const shownBirdId = isMatch ? targetBird.id : pickRandom(others, rng).id;
    return {
      id: `gswipe-${idx + 1}-${targetBird.id}-${shownBirdId}`,
      roundNumber: idx + 1,
      targetBirdId: targetBird.id,
      shownBirdId,
      category: 'body',
      isMatch,
    };
  });
}

export interface GardenFeedOption {
  id: string;
  foodBirdId: string;
  isCorrect: boolean;
}

export interface GardenFeedRound {
  roundNumber: number;
  targetBirdId: string;
  options: [GardenFeedOption, GardenFeedOption];
}

/**
 * "Feed me": 1 target bird (body card shown at top) + 2 food cards underneath
 * (1 matching food card, 1 sharply contrasting distractor food card).
 */
export function createGardenFeedRound(
  targetBird: GardenBird,
  allBirds: readonly GardenBird[],
  roundNumber = 1,
  rng: Rng = Math.random,
): GardenFeedRound {
  const preferred = allBirds.filter(
    (b) => b.id !== targetBird.id && targetBird.food.distractorFoodIds.includes(b.id),
  );
  const pool =
    preferred.length > 0 ? preferred : allBirds.filter((b) => b.id !== targetBird.id);
  const distractor = pickRandom(pool, rng);

  const raw: GardenFeedOption[] = [
    { id: `gfeed-${roundNumber}-ok-${targetBird.id}`, foodBirdId: targetBird.id, isCorrect: true },
    { id: `gfeed-${roundNumber}-no-${distractor.id}`, foodBirdId: distractor.id, isCorrect: false },
  ];
  const shuffled = shuffleArray(raw, rng);

  return {
    roundNumber,
    targetBirdId: targetBird.id,
    options: [shuffled[0], shuffled[1]],
  };
}

export function createGardenFeedGame(
  allBirds: readonly GardenBird[],
  rng: Rng = Math.random,
): GardenFeedRound[] {
  const chosen = shuffleArray(allBirds, rng).slice(0, GARDEN_FEED_ROUNDS_COUNT);
  return chosen.map((bird, idx) => createGardenFeedRound(bird, allBirds, idx + 1, rng));
}

export interface GardenFibOption {
  id: string;
  text: string;
  isFib: boolean;
}

export interface GardenFibRound {
  roundNumber: number;
  birdId: string;
  cardCategory: GardenQuizCategory;
  options: GardenFibOption[];
}

export function createGardenFibRound(
  bird: GardenBird,
  roundNumber = 1,
  rng: Rng = Math.random,
): GardenFibRound {
  // 2 true facts from body + sex ONLY (never eggs) + 1 fib
  const truePool = [...bird.bodyFacts, bird.sexDiffText];
  const chosenTrue = shuffleArray(truePool, rng).slice(0, 2);
  const chosenFib = pickRandom(bird.fibs, rng);
  const cardCategory: GardenQuizCategory = rng() < 0.5 ? 'body' : 'sex';

  const rawOptions: GardenFibOption[] = [
    { id: `gfib-${roundNumber}-t1`, text: chosenTrue[0], isFib: false },
    { id: `gfib-${roundNumber}-t2`, text: chosenTrue[1], isFib: false },
    { id: `gfib-${roundNumber}-f`, text: chosenFib, isFib: true },
  ];

  return {
    roundNumber,
    birdId: bird.id,
    cardCategory,
    options: shuffleArray(rawOptions, rng),
  };
}

export function createGardenFibGame(
  allBirds: readonly GardenBird[],
  rng: Rng = Math.random,
): GardenFibRound[] {
  const chosen = shuffleArray(allBirds, rng).slice(0, GARDEN_FIB_ROUNDS_COUNT);
  return chosen.map((bird, idx) => createGardenFibRound(bird, idx + 1, rng));
}

export interface GardenEggOption {
  id: string;
  birdId: string;
  label: string;
  isCorrect: boolean;
}

export interface GardenEggRound {
  roundNumber: number;
  targetBirdId: string;
  options: GardenEggOption[];
}

export function createGardenEggRound(
  targetBird: GardenBird,
  allBirds: readonly GardenBird[],
  roundNumber = 1,
  rng: Rng = Math.random,
): GardenEggRound {
  const lookalikes = shuffleArray(
    allBirds.filter(
      (b) => b.id !== targetBird.id && targetBird.egg.lookalikeEggIds.includes(b.id),
    ),
    rng,
  );
  const fallback = shuffleArray(
    allBirds.filter(
      (b) => b.id !== targetBird.id && !targetBird.egg.lookalikeEggIds.includes(b.id),
    ),
    rng,
  );
  const distractors = [...lookalikes, ...fallback].slice(0, 2);

  const rawOptions: GardenEggOption[] = [
    {
      id: `gegg-${roundNumber}-${targetBird.id}`,
      birdId: targetBird.id,
      label: targetBird.name,
      isCorrect: true,
    },
    ...distractors.map((b) => ({
      id: `gegg-${roundNumber}-${b.id}`,
      birdId: b.id,
      label: b.name,
      isCorrect: false,
    })),
  ];

  return {
    roundNumber,
    targetBirdId: targetBird.id,
    options: shuffleArray(rawOptions, rng),
  };
}

export function createGardenEggGame(
  allBirds: readonly GardenBird[],
  rng: Rng = Math.random,
): GardenEggRound[] {
  const chosen = shuffleArray(allBirds, rng).slice(0, GARDEN_EGG_ROUNDS_COUNT);
  return chosen.map((bird, idx) => createGardenEggRound(bird, allBirds, idx + 1, rng));
}



