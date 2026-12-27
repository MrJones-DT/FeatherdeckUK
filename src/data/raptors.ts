export type RaptorCategory = 'body' | 'head' | 'feet' | 'silhouette' | 'flightColour';

export interface RaptorSheetMeta {
  category: RaptorCategory;
  label: string;
  roman: string;
  promptLabel: string;
  src: string;
}

/**
 * Exact Learn the Families card order (Silhouette moved AFTER Feet):
 * 1. Body / Perch (3-...)
 * 2. Head / Beak (4-...)
 * 3. Feet / Talons (5-...)
 * 4. Flight Silhouette (1-...)
 * 5. In Flight Colouration (2-...)
 * (Followed by a dedicated final Key Facts screen — no swipe needed.)
 */
export const RAPTOR_SHEETS: RaptorSheetMeta[] = [
  {
    category: 'body',
    label: 'Body / Perch',
    roman: 'I',
    promptLabel: 'Posture & Habitat',
    src: '/assets/aistudio/3-Raptor-_Body_Perch_8221e6f6.jpeg',
  },
  {
    category: 'head',
    label: 'Head / Beak',
    roman: 'II',
    promptLabel: 'Head, Eyes & Beak',
    src: '/assets/aistudio/4-Raptor-Head_Beak_5c66e1a5.jpeg',
  },
  {
    category: 'feet',
    label: 'Feet / Talons',
    roman: 'III',
    promptLabel: 'Legs & Talons',
    src: '/assets/aistudio/5-Raptor-Feet_Talons_c3de4cde.jpeg',
  },
  {
    category: 'silhouette',
    label: 'Silhouette',
    roman: 'IV',
    promptLabel: 'Flight Silhouette',
    src: '/assets/aistudio/1-Raptor-In_Flight_6a022ceb.jpeg',
  },
  {
    category: 'flightColour',
    label: 'In Flight',
    roman: 'V',
    promptLabel: 'Flight Colouration',
    src: '/assets/aistudio/2-Raptor-In_Flight-_with_colour_c3639847.jpeg',
  },
];

export const RAPTOR_SHEET_BY_CATEGORY: Record<RaptorCategory, RaptorSheetMeta> =
  RAPTOR_SHEETS.reduce(
    (acc, sheet) => {
      acc[sheet.category] = sheet;
      return acc;
    },
    {} as Record<RaptorCategory, RaptorSheetMeta>,
  );

export interface RaptorFamily {
  id: string;
  name: string;
  exampleSpecies: string;
  latinName: string;
  col: number; // 0..3
  row: number; // 0..1
  learn: {
    silhouette: string;
    body: string;
    head: string;
    feet: string;
    flightColour: string;
  };
  /** Cut-down clues for Swipe, Right? (Family Edition) on Head & Feet cards. Must never name the family. */
  clues: {
    head: string;
    feet: string;
  };
  facts: string[];
}

/**
 * Descriptions are written for each family as a whole (not just a single example species).
 */
export const RAPTOR_FAMILIES: RaptorFamily[] = [
  {
    id: 'true-hawks',
    name: 'True Hawks',
    exampleSpecies: 'Sparrowhawk & Goshawk',
    latinName: 'Accipiter genus',
    col: 0,
    row: 0,
    learn: {
      body:
        'Sleek, agile woodland hunters with compact builds and alert upright posture on mossy branches. They favour dense woods, hedgerows, and gardens where cover hides sudden ambush chases.',
      head:
        'Relatively small, rounded heads with intense yellow to fierce orange-amber eyes and a crisp pale eyebrow line. Their short hooked dark bill lacks the falcon’s notched “tooth”.',
      feet:
        'Long, agile unfeathered yellow legs with thin gripping toes and needle-sharp talons—built for snatching fast-moving birds or mammals mid-chase through tight branches.',
      silhouette:
        'Short, broad, rounded wings paired with a long, straight-sided tail. In flight they alternate brisk bursts of wingbeats with a flat glide (“flap-flap-glide”), built for steering between tree trunks.',
      flightColour:
        'Pale undersides typically patterned with neat horizontal barring across breast and flanks, paired with cleanly banded tails. Females are markedly larger than males across the family.',
    },
    clues: {
      head: 'Pale brow & piercing yellow/orange eye',
      feet: 'Long yellow legs, sharp gripping toes',
    },
    facts: [
      'True hawks are built for sudden ambush bursts through woodland and hedgerows rather than lazy high soaring.',
      'Across the family, females are noticeably larger and heavier than males, reducing competition for prey.',
      'Their long, flexible tails act like rudders for razor-sharp turns between trees at speed.',
    ],
  },
  {
    id: 'falcons',
    name: 'Falcons',
    exampleSpecies: 'Kestrel, Peregrine, Hobby & Merlin',
    latinName: 'Falco genus',
    col: 1,
    row: 0,
    learn: {
      body:
        'Streamlined, athletic hunters ranging from the tiny merlin to the muscular peregrine. Falcons inhabit diverse UK landscapes—from farmland fence posts and moorland boulders to sea cliffs and city towers.',
      head:
        'Compact heads often showing dark “moustache” cheek marks, large dark eyes, a bright yellow eye-ring and cere, and a short hooked bill with a distinctive notch (“tomial tooth”).',
      feet:
        'Sturdy scaled yellow legs and long wide-spreading toes with curved black talons adapted for striking agile aerial prey or pinning down small voles and insects.',
      silhouette:
        'Long, sleek, sharply pointed wings and a neat tail—giving a crisp anchor or scythe outline. Unlike soaring raptors, falcons fly with fast, stiff wingbeats, tight chases, or sudden hovering.',
      flightColour:
        'Varied pale buff, cream, or rufous undersides marked with crisp vertical streaks or fine dark barring, generally with sharply pointed darker wingtips and neatly banded or plain tapered tails.',
    },
    clues: {
      head: 'Dark eyes & notched hooked bill',
      feet: 'Scaled yellow legs, curved black talons',
    },
    facts: [
      'Members of the falcon family use the notched “tooth” on their beak to dispatch prey quickly.',
      'Falcons include masters of speed (peregrine), hovering (kestrel), aerial dragonfly-catching (hobby), and moorland chases (merlin).',
      'Unlike hawks and buzzards, falcons do not usually build bulky stick nests—they use cliff ledges, old crow nests, or buildings.',
    ],
  },
  {
    id: 'buzzards',
    name: 'Buzzards',
    exampleSpecies: 'Common Buzzard',
    latinName: 'Buteo genus',
    col: 2,
    row: 0,
    learn: {
      body:
        'Medium-large, stocky, heavy-chested raptors with a relaxed slightly hunched posture. They perch patiently on fence posts, poles, and tree edges scanning open UK farmland, moors, and valley woods.',
      head:
        'Rounded, modest-sized heads with calm dark eyes, a gentle brow ridge, and a compact hooked bill set above a bright yellow cere.',
      feet:
        'Short to medium, sturdy unfeathered yellow legs and strong compact toes tipped with dark curved claws—well suited to dropping onto ground mammals, worms, and beetles.',
      silhouette:
        'Broad, plank-like wings with clearly splayed “fingered” primary tips and a short, wide, rounded fanned tail. Often seen soaring effortlessly in wide circles with wings held in a shallow V.',
      flightColour:
        'Enormously variable plumage from dark chocolate brown to pale cream beneath, commonly showing a pale breast patch or “necklace”, dark wrist marks, and broad pale inner-wing panels edged in dark trailing bands.',
    },
    clues: {
      head: 'Rounded brown head, calm dark eye',
      feet: 'Short strong unfeathered yellow legs',
    },
    facts: [
      'Buzzards conserve energy by riding rising warm air currents (thermals), soaring lazily in wide loops.',
      'Individual plumage varies more in buzzards than in almost any other UK bird of prey.',
      'Despite their imposing silhouette, buzzards are adaptable opportunists that eat earthworms, insects, and carrion as well as mammals.',
    ],
  },
  {
    id: 'eagles',
    name: 'Eagles',
    exampleSpecies: 'Golden & White-tailed Eagle',
    latinName: 'Aquila & Haliaeetus',
    col: 3,
    row: 0,
    learn: {
      body:
        'Colossal, powerful apex raptors dominating wild coasts, mountain glens, and sea lochs. Perched upright on rocky crags or gnarled pine snags, they dwarf every other British bird of prey.',
      head:
        'Broad, flat-crowned heads with fierce overhanging brow ridges above sharp eyes and massive, deeply hooked heavy bills built for tearing tough prey and carrion.',
      feet:
        'Enormous muscular legs and giant curved talons. Depending on the species, legs may be feathered right down to the toes (golden eagle) or bare thick yellow scales (white-tailed eagle).',
      silhouette:
        'Immense long broad wings with deeply splayed outer “fingers” and a boldly projecting head. Tails range from long and rounded (golden eagle) to short and wedge-shaped (white-tailed eagle).',
      flightColour:
        'Deep rich dark-brown undersides spanning 2 metres or more tip to tip, sometimes showing paler golden-buff hoods, young birds’ white wing/tail patches, or an adult white-tailed eagle’s crisp white tail.',
    },
    clues: {
      head: 'Massive hooked bill & heavy brow',
      feet: 'Enormous heavy toes & huge talons',
    },
    facts: [
      'Eagles boast the largest wingspans of any UK birds of prey—reaching well over 2 metres across.',
      'They build colossal nests called eyries on sea cliffs, mountain ledges, or tall pines, reusing them for decades.',
      'Eagle eyesight is several times sharper than a human’s, letting them spot hares, fish, or carrion from huge distances.',
    ],
  },
  {
    id: 'kites',
    name: 'Kites',
    exampleSpecies: 'Red Kite',
    latinName: 'Milvus genus',
    col: 0,
    row: 1,
    learn: {
      body:
        'Graceful, slender, long-winged raptors often seen gliding effortlessly above rolling hills, woodland valleys, and open farmland where they perch lightly on stout tree boughs.',
      head:
        'Contrasting pale streaked heads paired with crisp pale eyes and neat, modestly hooked yellow-based dark bills.',
      feet:
        'Relatively light, slender unfeathered yellow legs and modest dark claws—kites are mainly buoyant scavengers and small-prey hunters rather than heavy ambush killers.',
      silhouette:
        'Long, angular narrow wings kinked back at the wrists with spread finger tips, plus a signature forked triangular tail that twists constantly like a rudder to steer on light breezes.',
      flightColour:
        'Rich warm chestnut-rufous or earthy brown streaked bodies beneath clean contrasting pale wing panels (“windows”), dark outer wingtip fingers, and warm forked tails.',
    },
    clues: {
      head: 'Pale streaked head & neat beak',
      feet: 'Slender yellow legs, modest claws',
    },
    facts: [
      'Kites rarely beat their wings continuously—they adjust their forked tails like steering rudders on faint gusts.',
      'Primarily scavengers, they patrol open countryside looking for carrion, earthworms, and small prey.',
      'Kites often decorate their treetop nests with curiosities like sheep’s wool, scraps of paper, and bright cloth.',
    ],
  },
  {
    id: 'harriers',
    name: 'Harriers',
    exampleSpecies: 'Marsh & Hen Harrier',
    latinName: 'Circus genus',
    col: 1,
    row: 1,
    learn: {
      body:
        'Long-winged, lanky, slender open-country raptors perched lightly on wetland fence posts or heather hummocks across reedbeds, marshes, coastal flats, and upland moors.',
      head:
        'Keen bright eyes framed by a subtle owl-like rounded facial ruff that funnels faint rustling sounds from prey hidden deep inside tall grass, heather, or reeds.',
      feet:
        'Notably long, slim bright yellow legs and agile toes built to plunge straight down through dense reedbeds and tangled heather without snagging their wings.',
      silhouette:
        'Buoyant slim outlines with long relatively narrow wings held in a distinctive shallow V and a long straight narrow tail—gliding slowly just metres above ground (“quartering”).',
      flightColour:
        'Distinct differences between males and females: males often show bold grey or pale silver panels with neat black wingtips, while females and young are rich chocolate or tawny brown with paler wing linings.',
    },
    clues: {
      head: 'Yellow eyes & subtle facial ruff',
      feet: 'Long slim yellow legs & agile toes',
    },
    facts: [
      'Harriers hunt by “quartering”—flying slowly back and forth just above vegetation while listening carefully.',
      'Unlike most daytime raptors, their subtle facial ruff helps them pinpoint unseen voles and frogs by sound.',
      'In spring, males perform thrilling looping “sky-dancing” displays and pass food to the female mid-air.',
    ],
  },
  {
    id: 'osprey',
    name: 'Osprey',
    exampleSpecies: 'Osprey',
    latinName: 'Pandion haliaetus',
    col: 2,
    row: 1,
    learn: {
      body:
        'A unique, specialist fish-eating family with a bold dark-brown-and-white build. Perches upright on bare pine snags and dead limbs overlooking lochs, lakes, reservoirs, and rivers.',
      head:
        'Crisp snowy-white crown with slightly spiky nape feathers, piercing bright golden-yellow eyes, a bold dark eye-mask stripe, and a strongly curved dark fish-gripping bill.',
      feet:
        'Stout rough pale blue-grey legs covered in spiny scales (spicules) beneath wide feet with a reversible outer toe—locking two toes forward and two back onto slippery fish.',
      silhouette:
        'Long, narrow, strikingly crooked “gull-like” wings held bent back at the wrist (forming a shallow M shape head-on) paired with a short, crisp, square-ended tail.',
      flightColour:
        'Clean snowy-white belly and chest often marked by a fine dark necklace, stark dark wrist patches (“carpal marks”), and neatly barred pale-and-charcoal wing linings.',
    },
    clues: {
      head: 'White crown & dark eye stripe',
      feet: 'Spiny pale grey fish-gripping feet',
    },
    facts: [
      'Ospreys plunge feet-first into lakes and rivers from up to 30 metres high, sometimes vanishing under the splash.',
      'Once airborne, they spin caught fish to point head-first into the wind to reduce drag.',
      'Most UK ospreys migrate over 3,000 miles to West Africa every autumn, returning to the same nest each spring.',
    ],
  },
  {
    id: 'owls',
    name: 'Owls',
    exampleSpecies: 'Barn, Tawny & Little Owl',
    latinName: 'Strigiformes order',
    col: 3,
    row: 1,
    learn: {
      body:
        'Compact to upright stealth hunters across barns, woods, dry-stone walls, and rough grassland. Active mostly at dusk and night—though species like the little owl and short-eared owl hunt in daylight too.',
      head:
        'Broad rounded or flat-topped heads with forward-facing dark or golden-yellow eyes framed by sound-channelling facial discs and delicate downward-tucked hooked bills.',
      feet:
        'Cloaked in soft insulating feathers or bristles running down the legs and often across the upper toes, tipped with sharp curved talons for dropping accurately onto hidden prey.',
      silhouette:
        'Broad, softly rounded wings, large rounded heads tucked close to the shoulders, and short neat tails. Special serrated wing-edge feathers let them glide almost completely silently.',
      flightColour:
        'Remarkably varied plumage designed for camouflage or dusk stealth—from the barn owl’s ghostly snowy white to the tawny and little owl’s warmly mottled brown and buff.',
    },
    clues: {
      head: 'Forward-facing eyes & facial disc',
      feet: 'Softly feathered legs & sharp talons',
    },
    facts: [
      'Microscopic comb-like serrations along owl wing feathers break up airflow for nearly silent hunting flight.',
      'Forward-facing eyes and lopsided ear openings help owls pinpoint tiny rustling mice in near-total darkness.',
      'Not all owls hoot — tawny owls call "twit-twoo", barn owls give an eerie screech, and little owls often call in daylight.',
    ],
  },
];

export const RAPTOR_BY_ID: Record<string, RaptorFamily> = RAPTOR_FAMILIES.reduce(
  (acc, fam) => {
    acc[fam.id] = fam;
    return acc;
  },
  {} as Record<string, RaptorFamily>,
);
