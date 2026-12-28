import {
  IDENTIFIER_BIRDS,
  type BirdColor,
  type BirdHabitat,
  type BirdSize,
  type IdentifierBird,
} from '../data/identifierBirds.ts';

export interface IdentifierFilters {
  size: BirdSize | null;
  habitats: BirdHabitat[];
  colors: BirdColor[];
  features: string[];
}

export interface BirdMatch {
  bird: IdentifierBird;
  score: number;
  confidence: number; // 0..100 normalized score for UI bar
  matchedReasons: string[];
}

export interface IdentificationResult {
  matches: BirdMatch[];
  parsedKeywords: string[];
  hasSignals: boolean;
  isFallback: boolean;
}

export interface FollowUpOption {
  dimension: 'size' | 'habitat' | 'color' | 'feature';
  value: string;
  label: string;
  count: number;
}

export interface FollowUpQuestion {
  dimension: 'size' | 'habitat' | 'color' | 'feature';
  prompt: string;
  options: FollowUpOption[];
}

export const EMPTY_FILTERS: IdentifierFilters = {
  size: null,
  habitats: [],
  colors: [],
  features: [],
};

export const SIZE_LABELS: Record<BirdSize, string> = {
  tiny: 'Tiny (smaller than sparrow)',
  small: 'Small (robin / sparrow)',
  medium: 'Medium (blackbird / crow)',
  large: 'Large (pigeon / duck / buzzard)',
  huge: 'Huge (swan / heron / eagle)',
};

export const HABITAT_LABELS: Record<BirdHabitat, string> = {
  garden: 'Garden / feeder',
  woodland: 'Woodland / trees',
  water: 'Pond / river / lake',
  farmland: 'Fields / hedgerows',
  coast: 'Coast / cliffs',
  moorland: 'Moorland / hills',
  urban: 'Town / park / roof',
  sky: 'Soaring in sky',
};

export const COLOR_LABELS: Record<BirdColor, string> = {
  black: 'Black',
  white: 'White',
  brown: 'Brown',
  grey: 'Grey',
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
  red: 'Red',
  orange: 'Orange',
  pink: 'Pink / peach',
  chestnut: 'Chestnut / rusty',
  iridescent: 'Glossy / iridescent',
};

export const FEATURE_LABELS: Record<string, string> = {
  hovering: 'Hovering still',
  diving: 'Diving / plunging',
  swimming: 'Swimming',
  'climbing-down': 'Climbs headfirst down trees',
  'climbing-up': 'Climbs up tree trunks',
  drumming: 'Drumming on wood',
  'bobbing-tail': 'Bobbing / wagging tail',
  'forked-tail': 'Forked tail',
  'long-tail': 'Very long tail',
  'very-long-tail': 'Streamer / extra-long tail',
  'cocked-tail': 'Upright cocked tail',
  'red-breast': 'Red / orange breast',
  'green-head': 'Green head',
  'orange-beak': 'Orange beak',
  'yellow-beak': 'Yellow beak',
  'red-beak': 'Red beak',
  'white-beak': 'White beak / shield',
  'dagger-beak': 'Long dagger beak',
  'curved-beak': 'Curved beak',
  'spatulate-beak': 'Big spoon / flat beak',
  'hooked-beak': 'Hooked raptor beak',
  'black-cap': 'Black cap / head',
  'blue-cap': 'Blue cap',
  crest: 'Crest / tuft on head',
  'white-rump': 'Bright white rump',
  'long-neck': 'Long neck',
  'long-legs': 'Long legs',
  soaring: 'Soaring / circling',
  nocturnal: 'Active at dusk / night',
  'drying-wings': 'Holds wings out to dry',
  'heart-face': 'Heart-shaped white face',
  'black-and-white': 'Bold black & white',
  'all-black': 'All black',
  'yellow-eyes': 'Bright yellow eyes',
  'barred-chest': 'Barred / striped chest',
  'spotted-breast': 'Spotted chest',
  'yellow-wing-bar': 'Yellow wing flash',
  'blue-wing-patch': 'Bright blue wing flash',
  'black-collar': 'Black neck collar',
  'white-face': 'White face',
  'shallow-v-wings': 'Wings held in shallow V',
  'pointed-wings': 'Pointed falcon wings',
  'broad-wings': 'Broad soaring wings',
  'tree-climber': 'Clings to tree trunks',
  'ground-feeder': 'Feeds on the ground',
  flocks: 'Seen in flocks',
  speckled: 'Speckled / spotted',
  'red-face': 'Red face',
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'on', 'in', 'at', 'of', 'to', 'and', 'or', 'with', 'near',
  'by', 'it', 'its', 'was', 'is', 'are', 'very', 'quite', 'bit', 'saw', 'see',
  'bird', 'birds', 'that', 'this', 'my', 'our', 'from', 'into', 'over', 'out',
  'looks', 'like', 'some', 'had', 'has', 'have', 'one', 'about', 'around',
  'just', 'up', 'down', 'big', 'little', 'pretty', 'really', 'flying',
]);

const SIZE_SYNONYMS: Array<{ patterns: string[]; size: BirdSize; label: string }> = [
  { patterns: ['tiny', 'smallest', 'miniscule', 'minuscule', 'teensy', 'wee'], size: 'tiny', label: 'tiny' },
  { patterns: ['small', 'little', 'compact', 'dainty', 'petite'], size: 'small', label: 'small' },
  { patterns: ['medium', 'mid sized', 'midsize', 'average'], size: 'medium', label: 'medium' },
  { patterns: ['large', 'big', 'heavy', 'bulky', 'chunky'], size: 'large', label: 'large' },
  { patterns: ['huge', 'giant', 'enormous', 'massive', 'tall', 'vast'], size: 'huge', label: 'huge' },
];

const HABITAT_SYNONYMS: Array<{ patterns: string[]; habitat: BirdHabitat; label: string }> = [
  { patterns: ['garden', 'feeder', 'backyard', 'lawn', 'bird table', 'birdbath', 'hedge', 'bush', 'patio'], habitat: 'garden', label: 'garden' },
  { patterns: ['wood', 'woodland', 'forest', 'tree', 'trees', 'trunk', 'trunks', 'bark', 'oak', 'pine', 'conifer', 'branch'], habitat: 'woodland', label: 'woodland' },
  { patterns: ['pond', 'river', 'lake', 'stream', 'canal', 'water', 'wetland', 'marsh', 'reed', 'reedbed', 'reservoir', 'loch', 'swimming', 'floating', 'brook'], habitat: 'water', label: 'water' },
  { patterns: ['field', 'fields', 'farmland', 'farm', 'hedgerow', 'meadow', 'pasture', 'country', 'lane', 'verge', 'grassland'], habitat: 'farmland', label: 'farmland' },
  { patterns: ['coast', 'coastal', 'sea', 'beach', 'cliff', 'cliffs', 'estuary', 'shore', 'harbour', 'island'], habitat: 'coast', label: 'coast' },
  { patterns: ['moor', 'moorland', 'hill', 'hills', 'heather', 'mountain', 'highland', 'ridge', 'upland', 'heath'], habitat: 'moorland', label: 'moorland' },
  { patterns: ['town', 'city', 'park', 'urban', 'roof', 'rooftop', 'chimney', 'eaves', 'street', 'car park', 'pavement', 'building', 'cathedral'], habitat: 'urban', label: 'park/urban' },
  { patterns: ['sky', 'high up', 'overhead', 'circling', 'soaring', 'air'], habitat: 'sky', label: 'sky' },
];

const COLOR_SYNONYMS: Array<{ patterns: string[]; color: BirdColor; label: string }> = [
  { patterns: ['black', 'dark', 'sooty', 'jet'], color: 'black', label: 'black' },
  { patterns: ['white', 'snowy', 'pale', 'cream', 'creamy', 'silver'], color: 'white', label: 'white' },
  { patterns: ['brown', 'tan', 'buff', 'beige', 'sandy', 'earth'], color: 'brown', label: 'brown' },
  { patterns: ['grey', 'gray', 'slate', 'ash'], color: 'grey', label: 'grey' },
  { patterns: ['blue', 'turquoise', 'cobalt', 'electric blue', 'azure'], color: 'blue', label: 'blue' },
  { patterns: ['green', 'olive', 'emerald', 'lime'], color: 'green', label: 'green' },
  { patterns: ['yellow', 'gold', 'golden', 'lemon'], color: 'yellow', label: 'yellow' },
  { patterns: ['red', 'crimson', 'scarlet', 'ruby'], color: 'red', label: 'red' },
  { patterns: ['orange', 'ginger', 'peach', 'amber', 'tawny'], color: 'orange', label: 'orange' },
  { patterns: ['pink', 'pinkish', 'rosy', 'rose', 'salmon'], color: 'pink', label: 'pink' },
  { patterns: ['chestnut', 'rust', 'rusty', 'copper', 'rufous', 'russet', 'auburn'], color: 'chestnut', label: 'chestnut' },
  { patterns: ['iridescent', 'glossy', 'shiny', 'metallic', 'shimmering', 'purple'], color: 'iridescent', label: 'glossy' },
];

const FEATURE_SYNONYMS: Array<{ patterns: string[]; feature: string; label: string }> = [
  { patterns: ['hovering', 'hover', 'hovers', 'windhover', 'stationary in air'], feature: 'hovering', label: 'hovering' },
  { patterns: ['diving', 'dive', 'dives', 'plunge', 'plunges', 'stoop', 'underwater'], feature: 'diving', label: 'diving' },
  { patterns: ['swimming', 'swims', 'swim', 'paddling', 'floating', 'duck', 'swan', 'goose'], feature: 'swimming', label: 'swimming' },
  { patterns: ['climbing down', 'walking down', 'headfirst', 'head first', 'upside down on trunk', 'down tree', 'down a tree'], feature: 'climbing-down', label: 'climbing down trees' },
  { patterns: ['climbing up', 'climbs up', 'spirals up', 'up tree', 'up a tree'], feature: 'climbing-up', label: 'climbing up trees' },
  { patterns: ['drumming', 'drum', 'tapping', 'pecking wood', 'pecking tree', 'hammering'], feature: 'drumming', label: 'drumming' },
  { patterns: ['bobbing tail', 'wagging tail', 'wags tail', 'bobs tail', 'pumping tail', 'flicking tail', 'wagtail', 'tail bobbing'], feature: 'bobbing-tail', label: 'bobbing tail' },
  { patterns: ['forked tail', 'v tail', 'split tail', 'scissor tail', 'streamers'], feature: 'forked-tail', label: 'forked tail' },
  { patterns: ['very long tail', 'long tail', 'streaming tail'], feature: 'long-tail', label: 'long tail' },
  { patterns: ['cocked tail', 'upright tail', 'tail straight up', 'sticky up tail'], feature: 'cocked-tail', label: 'cocked tail' },
  { patterns: ['red breast', 'orange breast', 'red chest', 'orange chest', 'robin breast'], feature: 'red-breast', label: 'red/orange breast' },
  { patterns: ['green head', 'emerald head', 'bottle green head', 'shiny green head'], feature: 'green-head', label: 'green head' },
  { patterns: ['orange beak', 'orange bill'], feature: 'orange-beak', label: 'orange beak' },
  { patterns: ['yellow beak', 'yellow bill'], feature: 'yellow-beak', label: 'yellow beak' },
  { patterns: ['red beak', 'red bill'], feature: 'red-beak', label: 'red beak' },
  { patterns: ['white beak', 'white bill', 'white shield', 'white forehead'], feature: 'white-beak', label: 'white beak/shield' },
  { patterns: ['dagger beak', 'long beak', 'pointed beak', 'long pointed bill', 'spear beak'], feature: 'dagger-beak', label: 'long pointed beak' },
  { patterns: ['curved beak', 'curved bill', 'downcurved'], feature: 'curved-beak', label: 'curved beak' },
  { patterns: ['spoon bill', 'shovel beak', 'big flat bill', 'spatulate', 'huge beak', 'wide flat beak'], feature: 'spatulate-beak', label: 'spoon-shaped beak' },
  { patterns: ['hooked beak', 'hooked bill', 'raptor', 'bird of prey', 'talons'], feature: 'hooked-beak', label: 'hooked beak' },
  { patterns: ['black cap', 'black head', 'black hat', 'black crown'], feature: 'black-cap', label: 'black cap' },
  { patterns: ['blue cap', 'blue head', 'blue crown'], feature: 'blue-cap', label: 'blue cap' },
  { patterns: ['crest', 'tuft', 'tufted', 'mohawk', 'ear tufts', 'head frills', 'plume'], feature: 'crest', label: 'crest/tuft' },
  { patterns: ['white rump', 'white tail base', 'white bum', 'white patch on rump'], feature: 'white-rump', label: 'white rump' },
  { patterns: ['long neck', 'curved neck', 's neck', 'tall neck'], feature: 'long-neck', label: 'long neck' },
  { patterns: ['long legs', 'tall legs', 'stilt legs', 'wading'], feature: 'long-legs', label: 'long legs' },
  { patterns: ['soaring', 'soars', 'circling', 'circles', 'gliding', 'thermal'], feature: 'soaring', label: 'soaring' },
  { patterns: ['night', 'nocturnal', 'dusk', 'hooting', 'twit twoo', 'owl', 'screech'], feature: 'nocturnal', label: 'nocturnal/owl' },
  { patterns: ['drying wings', 'wings spread', 'wings out', 'holding wings out'], feature: 'drying-wings', label: 'drying wings' },
  { patterns: ['heart face', 'heart shaped face'], feature: 'heart-face', label: 'heart-shaped face' },
  { patterns: ['black and white', 'pied', 'monochrome'], feature: 'black-and-white', label: 'black & white' },
  { patterns: ['all black', 'completely black', 'solid black'], feature: 'all-black', label: 'all black' },
  { patterns: ['yellow eye', 'yellow eyes', 'golden eye'], feature: 'yellow-eyes', label: 'yellow eyes' },
  { patterns: ['barred', 'striped chest', 'striped belly'], feature: 'barred-chest', label: 'barred chest' },
  { patterns: ['spotted chest', 'spotted breast', 'speckled chest', 'speckled breast'], feature: 'spotted-breast', label: 'spotted breast' },
  { patterns: ['yellow wing', 'yellow wing bar'], feature: 'yellow-wing-bar', label: 'yellow wing flash' },
  { patterns: ['blue wing', 'blue patch', 'electric blue wing'], feature: 'blue-wing-patch', label: 'blue wing flash' },
  { patterns: ['collar', 'neck ring', 'black ring', 'neck band'], feature: 'black-collar', label: 'neck collar' },
  { patterns: ['white face', 'white cheeks'], feature: 'white-face', label: 'white face' },
  { patterns: ['shallow v', 'v shape wings', 'wings in a v'], feature: 'shallow-v-wings', label: 'shallow V wings' },
  { patterns: ['pointed wings', 'scythe wings', 'crescent wings', 'boomerang'], feature: 'pointed-wings', label: 'pointed wings' },
  { patterns: ['broad wings', 'wide wings', 'fingered wings', 'plank wings'], feature: 'broad-wings', label: 'broad wings' },
  { patterns: ['tree trunk', 'climbing', 'bark', 'trunk'], feature: 'tree-climber', label: 'tree climber' },
  { patterns: ['flock', 'flocks', 'murmuration', 'group', 'lots together'], feature: 'flocks', label: 'flocks' },
  { patterns: ['speckled', 'spotted', 'iridescent', 'starry'], feature: 'speckled', label: 'speckled' },
  { patterns: ['red face', 'crimson face', 'red wattle'], feature: 'red-face', label: 'red face' },
];

export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function isFuzzyMatch(token: string, word: string): boolean {
  if (token === word) return true;
  if (token.length < 4 || word.length < 4) return false;
  if (Math.abs(token.length - word.length) > 2) return false;
  const maxDist = Math.max(token.length, word.length) >= 7 ? 2 : 1;
  return levenshtein(token, word) <= maxDist;
}

function phraseMatchesText(normalizedText: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(normalizedText);
}

interface ParsedSignals {
  tokens: string[];
  sizes: Array<{ size: BirdSize; label: string }>;
  habitats: Array<{ habitat: BirdHabitat; label: string }>;
  colors: Array<{ color: BirdColor; label: string }>;
  features: Array<{ feature: string; label: string }>;
  parsedKeywords: string[];
}

function parseQuerySignals(rawText: string): ParsedSignals {
  const normalized = normalizeText(rawText);
  const tokens = normalized
    .split(' ')
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  const parsedKeywords: string[] = [];
  const addLabel = (l: string) => {
    if (!parsedKeywords.includes(l)) parsedKeywords.push(l);
  };

  const sizes: Array<{ size: BirdSize; label: string }> = [];
  for (const entry of SIZE_SYNONYMS) {
    if (entry.patterns.some((p) => phraseMatchesText(normalized, p))) {
      sizes.push({ size: entry.size, label: entry.label });
      addLabel(entry.label);
    }
  }

  const habitats: Array<{ habitat: BirdHabitat; label: string }> = [];
  for (const entry of HABITAT_SYNONYMS) {
    if (entry.patterns.some((p) => phraseMatchesText(normalized, p))) {
      habitats.push({ habitat: entry.habitat, label: entry.label });
      addLabel(entry.label);
    }
  }

  const colors: Array<{ color: BirdColor; label: string }> = [];
  for (const entry of COLOR_SYNONYMS) {
    if (entry.patterns.some((p) => phraseMatchesText(normalized, p))) {
      colors.push({ color: entry.color, label: entry.label });
      addLabel(entry.label);
    }
  }

  const features: Array<{ feature: string; label: string }> = [];
  for (const entry of FEATURE_SYNONYMS) {
    if (entry.patterns.some((p) => phraseMatchesText(normalized, p))) {
      features.push({ feature: entry.feature, label: entry.label });
      addLabel(entry.label);
    }
  }

  // Also include raw meaningful words if no synonym label already covers them
  for (const token of tokens) {
    if (!parsedKeywords.includes(token) && token.length >= 4) {
      // avoid duplicating e.g. 'orange' / 'beak' noise if already matched inside phrase
      if (!parsedKeywords.some((k) => k.includes(token))) {
        parsedKeywords.push(token);
      }
    }
  }

  return { tokens, sizes, habitats, colors, features, parsedKeywords: parsedKeywords.slice(0, 8) };
}

/** Special friendly helper: allow 'tiny' to softly match 'small' and 'large' to softly match 'huge'. */
function sizeScore(birdSize: BirdSize, targetSize: BirdSize): { points: number; exact: boolean } {
  if (birdSize === targetSize) return { points: 4.5, exact: true };
  const order: BirdSize[] = ['tiny', 'small', 'medium', 'large', 'huge'];
  const diff = Math.abs(order.indexOf(birdSize) - order.indexOf(targetSize));
  if (diff === 1) return { points: 1.5, exact: false };
  return { points: 0, exact: false };
}

/**
 * Pure offline scoring function ranking UK birds against free-text description and
 * tap-button filters. Handles typos gracefully and returns human-readable match reasons.
 */
export function identifyBirds(
  rawQuery: string,
  filters: IdentifierFilters,
  birds: IdentifierBird[] = IDENTIFIER_BIRDS,
): IdentificationResult {
  const normalized = normalizeText(rawQuery);
  const parsed = parseQuerySignals(rawQuery);

  const hasFilters =
    filters.size !== null ||
    filters.habitats.length > 0 ||
    filters.colors.length > 0 ||
    filters.features.length > 0;
  const hasText = normalized.length > 0 && parsed.tokens.length > 0;
  const hasSignals = hasText || hasFilters;

  if (!hasSignals) {
    return {
      matches: [],
      parsedKeywords: [],
      hasSignals: false,
      isFallback: false,
    };
  }

  const scored: BirdMatch[] = [];

  for (const bird of birds) {
    let score = 0;
    const reasons: string[] = [];
    const addReason = (reason: string) => {
      if (!reasons.includes(reason)) reasons.push(reason);
    };

    const birdNameNorm = normalizeText(bird.name);
    const birdNameWords = birdNameNorm.split(' ');
    const keywordWords = new Set<string>();
    const keywordPhrases: string[] = [];

    for (const kw of bird.keywords) {
      const kNorm = normalizeText(kw);
      if (kNorm.includes(' ')) {
        keywordPhrases.push(kNorm);
      } else if (kNorm.length > 1) {
        keywordWords.add(kNorm);
      }
      for (const w of kNorm.split(' ')) {
        if (w.length > 2) keywordWords.add(w);
      }
    }

    // 1. Direct bird name match (exact or typo-tolerant)
    if (hasText) {
      if (phraseMatchesText(normalized, birdNameNorm)) {
        score += 14;
        addReason(bird.name);
      } else {
        for (const t of parsed.tokens) {
          if (t.length < 3 || ['tit', 'owl', 'crow', 'duck', 'swan', 'dove', 'hawk', 'kite', 'gull'].includes(t)) {
            if (birdNameWords.includes(t)) {
              score += 5;
              addReason(t);
            }
            continue;
          }
          if (birdNameWords.some((nw) => isFuzzyMatch(t, nw))) {
            score += 9;
            addReason(t);
          }
        }
      }
    }

    // 2. Explicit tap-button filters (higher weight for precision)
    if (filters.size !== null) {
      const { points, exact } = sizeScore(bird.size, filters.size);
      if (points > 0) {
        score += exact ? 5 : 1.5;
        if (exact) addReason(filters.size);
      } else {
        score -= 2.5;
      }
    }

    for (const h of filters.habitats) {
      if (bird.habitats.includes(h)) {
        score += 4.5;
        addReason(HABITAT_LABELS[h].split('/')[0].trim().toLowerCase());
      } else {
        score -= 1.5;
      }
    }

    for (const c of filters.colors) {
      if (bird.colors.includes(c)) {
        score += 4;
        addReason(COLOR_LABELS[c].split('/')[0].trim().toLowerCase());
      } else {
        score -= 1;
      }
    }

    for (const f of filters.features) {
      if (bird.features.includes(f)) {
        score += 5.5;
        addReason((FEATURE_LABELS[f] ?? f).toLowerCase());
      } else {
        score -= 1.5;
      }
    }

    // 3. Parsed free-text signals
    for (const s of parsed.sizes) {
      const { points, exact } = sizeScore(bird.size, s.size);
      if (points > 0) {
        score += exact ? 3.5 : 1;
        if (exact) addReason(s.label);
      }
    }

    for (const h of parsed.habitats) {
      if (bird.habitats.includes(h.habitat)) {
        score += 3;
        addReason(h.label);
      }
    }

    for (const c of parsed.colors) {
      if (bird.colors.includes(c.color)) {
        score += 2.5;
        addReason(c.label);
      }
    }

    for (const f of parsed.features) {
      if (bird.features.includes(f.feature)) {
        score += 4.5;
        addReason(f.label);
      }
    }

    // 4. Multi-word keyword phrases directly from bird dataset
    if (hasText) {
      for (const phrase of keywordPhrases) {
        if (phraseMatchesText(normalized, phrase)) {
          score += 5;
          addReason(phrase);
        }
      }

      // 5. Individual token & typo-tolerant keyword matches
      const alreadyMatched = new Set(reasons.map((r) => normalizeText(r)));
      for (const token of parsed.tokens) {
        if (token.length < 3 || alreadyMatched.has(token)) continue;
        // Skip generic size/color words already handled above so they don't double count
        const isColorWord = COLOR_SYNONYMS.some((cs) => cs.patterns.includes(token));
        const isSizeWord = SIZE_SYNONYMS.some((ss) => ss.patterns.includes(token));
        const isHabWord = HABITAT_SYNONYMS.some((hs) => hs.patterns.includes(token));
        if (isColorWord || isSizeWord || isHabWord) continue;

        let matchedKw = false;
        if (keywordWords.has(token)) {
          score += 3.5;
          addReason(token);
          matchedKw = true;
        } else {
          for (const kw of keywordWords) {
            if (isFuzzyMatch(token, kw)) {
              score += 2.2;
              addReason(kw);
              matchedKw = true;
              break;
            }
          }
        }

        if (!matchedKw) {
          // Soft summary check for rare descriptive words
          if (phraseMatchesText(normalizeText(bird.summary), token)) {
            score += 1.5;
            addReason(token);
          }
        }
      }
    }

    if (score > 0.5 && reasons.length > 0) {
      scored.push({
        bird,
        score,
        confidence: 0,
        matchedReasons: reasons.slice(0, 5),
      });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.matchedReasons.length !== a.matchedReasons.length) {
      return b.matchedReasons.length - a.matchedReasons.length;
    }
    if (a.bird.inApp !== b.bird.inApp) return a.bird.inApp ? -1 : 1;
    return a.bird.name.localeCompare(b.bird.name);
  });

  if (scored.length === 0) {
    // Graceful fallback: return popular UK birds matching loose default curiosity
    const fallbackIds = ['robin', 'blue-tit', 'mallard', 'mute-swan', 'kestrel', 'magpie'];
    const fallbackBirds = fallbackIds
      .map((id) => birds.find((b) => b.id === id))
      .filter((b): b is IdentifierBird => Boolean(b))
      .map((bird) => ({
        bird,
        score: 0,
        confidence: 0,
        matchedReasons: ['popular UK bird'],
      }));

    return {
      matches: fallbackBirds,
      parsedKeywords: parsed.parsedKeywords,
      hasSignals: true,
      isFallback: true,
    };
  }

  const topScore = scored[0].score;
  const maxShown = scored.slice(0, 10).map((m) => ({
    ...m,
    confidence: Math.min(100, Math.max(20, Math.round((m.score / Math.max(topScore, 8)) * 100))),
  }));

  return {
    matches: maxShown,
    parsedKeywords: parsed.parsedKeywords,
    hasSignals: true,
    isFallback: false,
  };
}

/**
 * Dynamically suggests up to 3 quick tap-button questions that ACTUALLY split
 * the remaining candidate pool (never showing useless 0% or 100% options).
 */
export function getFollowUpQuestions(
  candidates: IdentifierBird[],
  filters: IdentifierFilters,
  maxQuestions = 3,
): FollowUpQuestion[] {
  const pool = candidates.length >= 2 ? candidates : IDENTIFIER_BIRDS;
  const poolSize = pool.length;
  const questions: FollowUpQuestion[] = [];

  const splitScore = (count: number) => {
    // Best split is close to 50/50
    const ratio = count / poolSize;
    return 1 - Math.abs(ratio - 0.5) * 2;
  };

  // 1. Size question (if not already picked)
  if (filters.size === null) {
    const counts = new Map<BirdSize, number>();
    for (const b of pool) {
      counts.set(b.size, (counts.get(b.size) ?? 0) + 1);
    }
    const options: FollowUpOption[] = Array.from(counts.entries())
      .filter(([, count]) => count > 0 && count < poolSize)
      .sort((a, b) => {
        const order: BirdSize[] = ['tiny', 'small', 'medium', 'large', 'huge'];
        return order.indexOf(a[0]) - order.indexOf(b[0]);
      })
      .map(([size, count]) => ({
        dimension: 'size',
        value: size,
        label: SIZE_LABELS[size].split(' (')[0],
        count,
      }));

    if (options.length >= 2) {
      questions.push({
        dimension: 'size',
        prompt: 'Roughly what size was it?',
        options: options.slice(0, 5),
      });
    }
  }

  // 2. Habitat question
  const habitatCounts = new Map<BirdHabitat, number>();
  for (const b of pool) {
    for (const h of b.habitats) {
      if (!filters.habitats.includes(h)) {
        habitatCounts.set(h, (habitatCounts.get(h) ?? 0) + 1);
      }
    }
  }
  const habitatOptions: FollowUpOption[] = Array.from(habitatCounts.entries())
    .filter(([, count]) => count > 0 && count < poolSize)
    .sort((a, b) => splitScore(b[1]) - splitScore(a[1]) || b[1] - a[1])
    .slice(0, 5)
    .map(([hab, count]) => ({
      dimension: 'habitat',
      value: hab,
      label: HABITAT_LABELS[hab],
      count,
    }));

  if (habitatOptions.length >= 2) {
    questions.push({
      dimension: 'habitat',
      prompt: 'Where did you see it?',
      options: habitatOptions,
    });
  }

  // 3. Colours question
  const colorCounts = new Map<BirdColor, number>();
  for (const b of pool) {
    for (const c of b.colors) {
      if (!filters.colors.includes(c)) {
        colorCounts.set(c, (colorCounts.get(c) ?? 0) + 1);
      }
    }
  }
  const colorOptions: FollowUpOption[] = Array.from(colorCounts.entries())
    .filter(([, count]) => count > 0 && count < poolSize)
    .sort((a, b) => splitScore(b[1]) - splitScore(a[1]) || b[1] - a[1])
    .slice(0, 6)
    .map(([col, count]) => ({
      dimension: 'color',
      value: col,
      label: COLOR_LABELS[col],
      count,
    }));

  if (colorOptions.length >= 2) {
    questions.push({
      dimension: 'color',
      prompt: 'Which main colour stood out?',
      options: colorOptions,
    });
  }

  // 4. Distinctive features / beak / behaviour question
  const featureCounts = new Map<string, number>();
  for (const b of pool) {
    for (const f of b.features) {
      if (!filters.features.includes(f) && FEATURE_LABELS[f]) {
        featureCounts.set(f, (featureCounts.get(f) ?? 0) + 1);
      }
    }
  }
  const featureOptions: FollowUpOption[] = Array.from(featureCounts.entries())
    .filter(([, count]) => count > 0 && count < poolSize)
    .sort((a, b) => splitScore(b[1]) - splitScore(a[1]) || b[1] - a[1])
    .slice(0, 6)
    .map(([feat, count]) => ({
      dimension: 'feature',
      value: feat,
      label: FEATURE_LABELS[feat],
      count,
    }));

  if (featureOptions.length >= 2) {
    questions.push({
      dimension: 'feature',
      prompt: 'Any standout beak, marking or action?',
      options: featureOptions,
    });
  }

  return questions.slice(0, maxQuestions);
}
