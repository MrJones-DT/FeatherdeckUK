export type RaptorSpeciesCategory = 'perch' | 'head' | 'flight' | 'hunting';

export interface RaptorSpeciesSheetPair {
  category: RaptorSpeciesCategory;
  label: string;
  roman: string;
  promptLabel: string;
  srcA: string;
  srcB: string;
}

/**
 * Exact 4-column x 2-row sprite sheet pairs (1344x756, 8:9 cells).
 * File A: first 8 species (Kestrel .. Golden Eagle)
 * File B: second 8 species (White-tailed Eagle .. Little Owl)
 */
export const RAPTOR_SPECIES_SHEETS: RaptorSpeciesSheetPair[] = [
  {
    category: 'perch',
    label: 'Perch',
    roman: 'I',
    promptLabel: 'Perched Posture',
    srcA: '/assets/aistudio/A-birdsofprey-Perch_61588289.jpeg',
    srcB: '/assets/aistudio/B-birdsofprey-_Perch_d5a48c70.jpeg',
  },
  {
    category: 'head',
    label: 'Head',
    roman: 'II',
    promptLabel: 'Head & Eyes',
    srcA: '/assets/aistudio/A-birdsofprey-_heads_07b54f73.jpeg',
    srcB: '/assets/aistudio/B-birdsofprey-_heads_246c3ae7.jpeg',
  },
  {
    category: 'flight',
    label: 'In Flight',
    roman: 'III',
    promptLabel: 'Underside in Flight',
    srcA: '/assets/aistudio/A-birdsofprey-_flight_86be066d.jpeg',
    srcB: '/assets/aistudio/B-birdsofprey-_flight_29334fd4.jpeg',
  },
  {
    category: 'hunting',
    label: 'Hunting',
    roman: 'IV',
    promptLabel: 'Hunting & Flying Style',
    srcA: '/assets/aistudio/A-birdsofprey-hunting-flying_6fa5bd01.jpeg',
    srcB: '/assets/aistudio/B-birdsofprey-hunting-flying_6c344d1e.jpeg',
  },
];

export const RAPTOR_SPECIES_SHEET_BY_CATEGORY: Record<
  RaptorSpeciesCategory,
  RaptorSpeciesSheetPair
> = RAPTOR_SPECIES_SHEETS.reduce(
  (acc, sheet) => {
    acc[sheet.category] = sheet;
    return acc;
  },
  {} as Record<RaptorSpeciesCategory, RaptorSpeciesSheetPair>,
);

export interface RaptorSpecies {
  id: string;
  name: string;
  latinName: string;
  familyId:
    | 'falcons'
    | 'true-hawks'
    | 'buzzards'
    | 'eagles'
    | 'kites'
    | 'harriers'
    | 'osprey'
    | 'owls';
  familyLabel: string;
  sheet: 'A' | 'B';
  col: number; // 0..3
  row: number; // 0..1
  huntingDescription: string;
  keyFacts: string[];
  /** Lookalike family IDs used for Odd One Out Family Mode distractors */
  lookalikeFamilyIds: string[];
}

export function getRaptorSpeciesSheetSrc(
  species: RaptorSpecies,
  category: RaptorSpeciesCategory,
): string {
  const pair = RAPTOR_SPECIES_SHEET_BY_CATEGORY[category];
  return species.sheet === 'A' ? pair.srcA : pair.srcB;
}

export const RAPTOR_SPECIES: RaptorSpecies[] = [
  /* -------------------------------- File A -------------------------------- */
  {
    id: 'kestrel',
    name: 'Kestrel',
    latinName: 'Falco tinnunculus',
    familyId: 'falcons',
    familyLabel: 'Falcon',
    sheet: 'A',
    col: 0,
    row: 0,
    huntingDescription:
      'Hovers stationary into the wind ("windhover") with rapid wingbeats and a fanned tail, scanning grassland below before dropping vertically onto voles and insects.',
    keyFacts: [
      'Known as the "windhover" for its hovering flight into the breeze with a fanned tail.',
      'Can see ultraviolet light, helping it spot fresh vole trails across grassland.',
    ],
    lookalikeFamilyIds: ['true-hawks', 'buzzards'],
  },
  {
    id: 'peregrine-falcon',
    name: 'Peregrine Falcon',
    latinName: 'Falco peregrinus',
    familyId: 'falcons',
    familyLabel: 'Falcon',
    sheet: 'A',
    col: 1,
    row: 0,
    huntingDescription:
      'Climbs high above cliffs or cities, then folds its wings into a teardrop for a high-speed stoop (dive) to strike pigeons and other birds mid-air.',
    keyFacts: [
      'The fastest creature on Earth, diving at over 200 mph during its hunting stoop.',
      'Uses tall city buildings and cathedrals just like natural sea cliffs for nesting.',
    ],
    lookalikeFamilyIds: ['true-hawks', 'osprey'],
  },
  {
    id: 'hobby',
    name: 'Hobby',
    latinName: 'Falco subbuteo',
    familyId: 'falcons',
    familyLabel: 'Falcon',
    sheet: 'A',
    col: 2,
    row: 0,
    huntingDescription:
      'Ultra-agile aerial hunter with scythe-like wings; snatches dragonflies and swallows straight out of the air, often transferring prey from talons to beak in flight.',
    keyFacts: [
      'Often catches dragonflies mid-air and eats them on the wing.',
      'Identifiable from below by bold black breast streaks and rusty-red thighs.',
    ],
    lookalikeFamilyIds: ['true-hawks', 'harriers'],
  },
  {
    id: 'merlin',
    name: 'Merlin',
    latinName: 'Falco columbarius',
    familyId: 'falcons',
    familyLabel: 'Falcon',
    sheet: 'A',
    col: 3,
    row: 0,
    huntingDescription:
      'Flies fast and low over open moorland and heather, chasing down small songbirds like meadow pipits in tight, twisting tail-chases.',
    keyFacts: [
      'The UK’s smallest bird of prey, scarcely larger than a song thrush.',
      'Chases small moorland songbirds in rapid, twisting low-level pursuits.',
    ],
    lookalikeFamilyIds: ['true-hawks', 'kites'],
  },
  {
    id: 'sparrowhawk',
    name: 'Sparrowhawk',
    latinName: 'Accipiter nisus',
    familyId: 'true-hawks',
    familyLabel: 'True Hawk',
    sheet: 'A',
    col: 0,
    row: 1,
    huntingDescription:
      'Stealthy woodland ambush hunter; uses rapid flap-flap-glide flight to weave through trees and surprise small garden songbirds along hedgerows.',
    keyFacts: [
      'Females can be up to twice as heavy as males, letting them catch larger birds.',
      'Uses quick bursts of flap-flap-glide flight to ambush prey along hedgerows.',
    ],
    lookalikeFamilyIds: ['falcons', 'harriers'],
  },
  {
    id: 'goshawk',
    name: 'Goshawk',
    latinName: 'Accipiter gentilis',
    familyId: 'true-hawks',
    familyLabel: 'True Hawk',
    sheet: 'A',
    col: 1,
    row: 1,
    huntingDescription:
      'Powerful forest sprinter; launches explosive, short-range chases through dense conifer trunks to catch pigeons, crows, and squirrels.',
    keyFacts: [
      'Much stockier than a sparrowhawk, with fluffy white undertail feathers visible in flight.',
      'Built for explosive high-speed sprints through dense forest trunks.',
    ],
    lookalikeFamilyIds: ['falcons', 'buzzards'],
  },
  {
    id: 'common-buzzard',
    name: 'Common Buzzard',
    latinName: 'Buteo buteo',
    familyId: 'buzzards',
    familyLabel: 'Buzzard',
    sheet: 'A',
    col: 2,
    row: 1,
    huntingDescription:
      'Soars lazily on thermals scanning open farmland, or perches on fence posts waiting to drop onto rabbits, small mammals, and earthworms.',
    keyFacts: [
      'Now the UK’s most widespread bird of prey, known for its mewing "pee-oo!" call.',
      'Plumage ranges widely from dark chocolate brown to almost creamy white underneath.',
    ],
    lookalikeFamilyIds: ['eagles', 'harriers'],
  },
  {
    id: 'golden-eagle',
    name: 'Golden Eagle',
    latinName: 'Aquila chrysaetos',
    familyId: 'eagles',
    familyLabel: 'Eagle',
    sheet: 'A',
    col: 3,
    row: 1,
    huntingDescription:
      'Glides low along mountain ridges and valleys, using sudden, powerful swoops to ambush mountain hares, grouse, and rabbits.',
    keyFacts: [
      'Has fully feathered legs down to its toes to protect against cold winds and prey.',
      'Reuses colossal cliffside nests called eyries for many decades.',
    ],
    lookalikeFamilyIds: ['buzzards', 'kites'],
  },

  /* -------------------------------- File B -------------------------------- */
  {
    id: 'white-tailed-eagle',
    name: 'White-tailed Eagle',
    latinName: 'Haliaeetus albicilla',
    familyId: 'eagles',
    familyLabel: 'Eagle',
    sheet: 'B',
    col: 0,
    row: 0,
    huntingDescription:
      'Patrols coastal cliffs and lochs with slow, heavy wingbeats; snatches large fish from the surface or hunts seabirds and scavenges carrion.',
    keyFacts: [
      'The UK’s largest bird of prey, nicknamed the "flying barn door" for its huge broad wings.',
      'Sports a short, crisp white wedge-shaped tail and bare bright yellow legs.',
    ],
    lookalikeFamilyIds: ['buzzards', 'osprey'],
  },
  {
    id: 'red-kite',
    name: 'Red Kite',
    latinName: 'Milvus milvus',
    familyId: 'kites',
    familyLabel: 'Kite',
    sheet: 'B',
    col: 1,
    row: 0,
    huntingDescription:
      'Buoyant scavenger; glides effortlessly over rolling hills using its deeply forked tail like a rudder to spot carrion, worms, and small dead prey.',
    keyFacts: [
      'Has an unmistakable deeply forked reddish tail that twists like a rudder.',
      'Recovered from near extinction in Britain to become one of our biggest conservation wins.',
    ],
    lookalikeFamilyIds: ['buzzards', 'harriers'],
  },
  {
    id: 'marsh-harrier',
    name: 'Marsh Harrier',
    latinName: 'Circus aeruginosus',
    familyId: 'harriers',
    familyLabel: 'Harrier',
    sheet: 'B',
    col: 2,
    row: 0,
    huntingDescription:
      'Quarters slowly and methodically just above reedbeds with wings held in a shallow V, listening and watching before dropping onto birds, voles, or frogs.',
    keyFacts: [
      'Our largest harrier, patrolling wetland reedbeds with slow, buoyant wingbeats.',
      'Uses both keen hearing and sight to locate prey tucked deep inside tall reeds.',
    ],
    lookalikeFamilyIds: ['buzzards', 'kites'],
  },
  {
    id: 'hen-harrier',
    name: 'Hen Harrier',
    latinName: 'Circus cyaneus',
    familyId: 'harriers',
    familyLabel: 'Harrier',
    sheet: 'B',
    col: 3,
    row: 0,
    huntingDescription:
      'Floats low and ghostly over upland heather moorland with a shallow V wing posture, banking suddenly to pounce on meadow pipits, skylarks, and voles.',
    keyFacts: [
      'Adult males are pale silvery grey with black wingtips, earning the nickname "grey ghost".',
      'Performs dramatic spring "sky-dancing" displays above upland heather moors.',
    ],
    lookalikeFamilyIds: ['falcons', 'kites'],
  },
  {
    id: 'osprey',
    name: 'Osprey',
    latinName: 'Pandion haliaetus',
    familyId: 'osprey',
    familyLabel: 'Osprey',
    sheet: 'B',
    col: 0,
    row: 1,
    huntingDescription:
      'Hovers briefly over lakes and rivers before plunging feet-first in a dramatic splash, gripping slippery fish headfirst with spiny talons.',
    keyFacts: [
      'Locks fish securely with spiny foot pads and a reversible outer toe.',
      'Migrates thousands of miles between UK lochs and West Africa every year.',
    ],
    lookalikeFamilyIds: ['eagles', 'falcons'],
  },
  {
    id: 'barn-owl',
    name: 'Barn Owl',
    latinName: 'Tyto alba',
    familyId: 'owls',
    familyLabel: 'Owl',
    sheet: 'B',
    col: 1,
    row: 1,
    huntingDescription:
      'Flies silently and low over rough grassland with legs dangling, using pinpoint hearing and its heart-shaped facial disc to locate voles in deep grass.',
    keyFacts: [
      'Does not hoot — it gives an eerie, drawn-out screech across dusk meadows.',
      'Comb-like edges on its flight feathers break up airflow for nearly silent flight.',
    ],
    lookalikeFamilyIds: ['harriers', 'buzzards'],
  },
  {
    id: 'tawny-owl',
    name: 'Tawny Owl',
    latinName: 'Strix aluco',
    familyId: 'owls',
    familyLabel: 'Owl',
    sheet: 'B',
    col: 2,
    row: 1,
    huntingDescription:
      'Strictly nocturnal perch-and-wait hunter; sits silently on a woodland branch listening for mice and voles before swooping down soundlessly.',
    keyFacts: [
      'Produces the classic woodland "twit-twoo" duet — a female "ke-wick" and male "hoo-hoo".',
      'Pure dark forward-facing eyes give it exceptional night vision in dense woods.',
    ],
    lookalikeFamilyIds: ['buzzards', 'true-hawks'],
  },
  {
    id: 'little-owl',
    name: 'Little Owl',
    latinName: 'Athene noctua',
    familyId: 'owls',
    familyLabel: 'Owl',
    sheet: 'B',
    col: 3,
    row: 1,
    huntingDescription:
      'Active day and night; perches on stone walls, fences, and low branches, dropping down quickly onto beetles, earthworms, and small rodents.',
    keyFacts: [
      'Often seen perched boldly in broad daylight on dry-stone walls and fence posts.',
      'A non-native resident introduced to Britain in the late 1800s.',
    ],
    lookalikeFamilyIds: ['falcons', 'true-hawks'],
  },
];

export const RAPTOR_SPECIES_BY_ID: Record<string, RaptorSpecies> =
  RAPTOR_SPECIES.reduce(
    (acc, sp) => {
      acc[sp.id] = sp;
      return acc;
    },
    {} as Record<string, RaptorSpecies>,
  );

export function getSpeciesForFamily(familyId: string): RaptorSpecies[] {
  return RAPTOR_SPECIES.filter((sp) => sp.familyId === familyId);
}

/**
 * Curated bank of Raptor Find-the-Fib items (Game 4: 15 rounds, 10/5/2 scoring).
 * Each item shows a real species or family card alongside 2 true facts and 1 plausible fib.
 */
export interface RaptorFibItem {
  id: string;
  speciesId: string;
  heading: string;
  subtitle: string;
  trueFacts: [string, string];
  fib: string;
  correction: string;
}

export const RAPTOR_FIB_BANK: RaptorFibItem[] = [
  {
    id: 'fib-falcons-soar',
    speciesId: 'peregrine-falcon',
    heading: 'Falcons',
    subtitle: 'Family fact check',
    trueFacts: [
      'Falcons have pointed wings and a notched beak tip ("tomial tooth") used to sever prey’s neck.',
      'Some UK falcons dive at speed, while others hover or snatch dragonflies straight out of the air.',
    ],
    fib: 'Falcons soar in lazy circles for hours without beating their wings.',
    correction: 'That describes buzzards and eagles — falcons fly with brisk, powerful wingbeats.',
  },
  {
    id: 'fib-buzzards-hover',
    speciesId: 'common-buzzard',
    heading: 'Common Buzzard',
    subtitle: 'Buzzard family',
    trueFacts: [
      'Soars lazily on thermals scanning open farmland, often calling with a mewing "pee-oo!".',
      'Eats earthworms, beetles, and carrion as well as rabbits and voles.',
    ],
    fib: 'Buzzards are the only UK raptor that hovers.',
    correction: 'Kestrels are the UK’s classic hovering hunter ("windhover"), and ospreys also hover briefly.',
  },
  {
    id: 'fib-sparrowhawk-tail',
    speciesId: 'sparrowhawk',
    heading: 'Sparrowhawk',
    subtitle: 'True Hawk family',
    trueFacts: [
      'Weaves rapidly through trees and hedgerows using quick flap-flap-glide flight.',
      'Females can be up to twice as heavy as males, letting them catch larger birds.',
    ],
    fib: 'Sparrowhawks have a deeply forked tail used like a rudder.',
    correction: 'That’s the red kite! Sparrowhawks have a long, narrow, square-ended tail.',
  },
  {
    id: 'fib-kestrel-eyes',
    speciesId: 'kestrel',
    heading: 'Kestrel',
    subtitle: 'Falcon family',
    trueFacts: [
      'Hovers stationary into the wind with rapid wingbeats and a fanned tail.',
      'Can detect ultraviolet traces from vole urine trails across grassland.',
    ],
    fib: 'Kestrels plunge feet-first underwater to catch slippery freshwater fish.',
    correction: 'That’s the osprey — kestrels drop vertically onto voles and insects in grass.',
  },
  {
    id: 'fib-red-kite-tail',
    speciesId: 'red-kite',
    heading: 'Red Kite',
    subtitle: 'Kite family',
    trueFacts: [
      'Uses its deeply forked reddish tail constantly like a rudder to steer on light breezes.',
      'One of the UK’s greatest conservation comeback stories after nearly vanishing.',
    ],
    fib: 'Red kites sprint explosively through dense conifer trunks to catch squirrels.',
    correction: 'That’s the goshawk — red kites are buoyant open-country scavengers.',
  },
  {
    id: 'fib-osprey-toes',
    speciesId: 'osprey',
    heading: 'Osprey',
    subtitle: 'Osprey family',
    trueFacts: [
      'Has rough spiny pads under its feet and a reversible outer toe to lock slippery fish.',
      'Rotates captured fish to point head-first in flight to cut air drag.',
    ],
    fib: 'Ospreys stay in Britain all winter hunting voles across frosty barns.',
    correction: 'Most UK ospreys migrate south to West Africa for winter.',
  },
  {
    id: 'fib-barn-owl-call',
    speciesId: 'barn-owl',
    heading: 'Barn Owl',
    subtitle: 'Owl family',
    trueFacts: [
      'Comb-like serrations on its flight feathers allow almost completely silent flight.',
      'Its heart-shaped facial disc funnels faint mouse rustles straight to its ears.',
    ],
    fib: 'Barn owls give the classic deep woodland "twit-twoo" hoot after sunset.',
    correction: 'That’s the tawny owl! Barn owls give an eerie, drawn-out screech.',
  },
  {
    id: 'fib-golden-eagle-legs',
    speciesId: 'golden-eagle',
    heading: 'Golden Eagle',
    subtitle: 'Eagle family',
    trueFacts: [
      'Legs are feathered all the way down to the toes for warmth and protection.',
      'Reuses massive cliffside nests called eyries for decades.',
    ],
    fib: 'Golden eagles are the UK’s smallest raptor, barely larger than a blackbird.',
    correction: 'That’s closer to the merlin! Golden eagles have a colossal wingspan over 2 metres.',
  },
  {
    id: 'fib-white-tailed-wing',
    speciesId: 'white-tailed-eagle',
    heading: 'White-tailed Eagle',
    subtitle: 'Eagle family',
    trueFacts: [
      'Nicknamed the "flying barn door" for its huge, broad, parallel-edged wings.',
      'Patrols coastal cliffs and lochs, snatching fish or scavenging seabirds and carrion.',
    ],
    fib: 'White-tailed eagles have densely feathered legs right down to the toes.',
    correction: 'Golden eagles have feathered "trousers" — white-tailed eagles have bare yellow legs.',
  },
  {
    id: 'fib-marsh-harrier-habitat',
    speciesId: 'marsh-harrier',
    heading: 'Marsh Harrier',
    subtitle: 'Harrier family',
    trueFacts: [
      'Quarters slowly just above reedbeds with wings held in a shallow V.',
      'Uses both sight and hearing to locate frogs, voles, and chicks in tall reeds.',
    ],
    fib: 'Marsh harriers nest on tall city skyscrapers to dive after pigeons at 200 mph.',
    correction: 'That’s the peregrine falcon — marsh harriers stick to lowland wetlands and reedbeds.',
  },
  {
    id: 'fib-hen-harrier-nickname',
    speciesId: 'hen-harrier',
    heading: 'Hen Harrier',
    subtitle: 'Harrier family',
    trueFacts: [
      'Adult males are pale silvery grey with black wingtips, nicknamed the "grey ghost".',
      'Floats low over upland heather moorland banking suddenly onto songbirds and voles.',
    ],
    fib: 'Hen harriers sit silently in dark woodland hollows waiting for mice at midnight.',
    correction: 'That’s the tawny owl — hen harriers are daytime open-moorland hunters.',
  },
  {
    id: 'fib-hobby-prey',
    speciesId: 'hobby',
    heading: 'Hobby',
    subtitle: 'Falcon family',
    trueFacts: [
      'Has long scythe-like wings built for catching dragonflies and swallows mid-air.',
      'Often transfers caught prey from its talons straight to its beak in flight.',
    ],
    fib: 'Hobbies spend most of the day sitting hunched on fence posts digging for earthworms.',
    correction: 'That’s the common buzzard — hobbies are ultra-agile aerial hunters.',
  },
  {
    id: 'fib-merlin-size',
    speciesId: 'merlin',
    heading: 'Merlin',
    subtitle: 'Falcon family',
    trueFacts: [
      'Flies fast and low over open moorland in tight, twisting chases after meadow pipits.',
      'The UK’s smallest bird of prey, barely larger than a song thrush.',
    ],
    fib: 'Merlins patrol Scottish sea lochs with slow, heavy wingbeats snatching large salmon.',
    correction: 'That’s the white-tailed eagle — merlins chase tiny songbirds across heather moors.',
  },
  {
    id: 'fib-goshawk-habitat',
    speciesId: 'goshawk',
    heading: 'Goshawk',
    subtitle: 'True Hawk family',
    trueFacts: [
      'Launches explosive short-range sprints through dense conifer trunks.',
      'Often shows fluffy pure-white undertail feathers when soaring above woods.',
    ],
    fib: 'Goshawks hover motionless above open motorways looking down for roadside voles.',
    correction: 'That’s the kestrel — goshawks are powerful forest ambush sprinters.',
  },
  {
    id: 'fib-tawny-owl-day',
    speciesId: 'tawny-owl',
    heading: 'Tawny Owl',
    subtitle: 'Owl family',
    trueFacts: [
      'Strictly nocturnal perch-and-wait hunter listening silently from woodland branches.',
      'Makes the familiar woodland "twit-twoo" duet between a pair.',
    ],
    fib: 'Tawny owls have bright lemon-yellow eyes and spend sunny afternoons perched on stone walls.',
    correction: 'That’s the little owl — tawny owls have coal-black eyes and stay strictly nocturnal.',
  },
  {
    id: 'fib-little-owl-native',
    speciesId: 'little-owl',
    heading: 'Little Owl',
    subtitle: 'Owl family',
    trueFacts: [
      'Active both day and night, dropping from stone walls onto beetles and earthworms.',
      'Introduced to Britain in the late 1800s rather than being an ancient native.',
    ],
    fib: 'Little owls have a pure-white heart-shaped facial disc and screech eerily in barns.',
    correction: 'That’s the barn owl — little owls are compact, spotted, flat-headed owls with yellow eyes.',
  },
];
