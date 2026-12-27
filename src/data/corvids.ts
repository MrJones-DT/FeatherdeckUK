export type CardCategory = 'body' | 'head' | 'feet' | 'silhouette' | 'wingspan';

export interface SheetMeta {
  category: CardCategory;
  label: string;
  roman: string;
  promptLabel: string;
  src: string;
}

export const CARD_SHEETS: SheetMeta[] = [
  {
    category: 'body',
    label: 'Body',
    roman: 'I',
    promptLabel: 'Body & Shape',
    src: '/assets/aistudio/1-Corvid-body_500e7882.jpeg',
  },
  {
    category: 'head',
    label: 'Head',
    roman: 'II',
    promptLabel: 'Head & Beak',
    src: '/assets/aistudio/2-Corvid-Heads_5452f9a4.jpeg',
  },
  {
    category: 'feet',
    label: 'Feet',
    roman: 'III',
    promptLabel: 'Feet & Legs',
    src: '/assets/aistudio/3-Corvid-Feet_0a8136f7.jpeg',
  },
  {
    category: 'silhouette',
    label: 'Silhouette',
    roman: 'IV',
    promptLabel: 'Flight Silhouette',
    src: '/assets/aistudio/4-Corvid-silhouette_a1a1d9c0.jpeg',
  },
  {
    category: 'wingspan',
    label: 'Wingspan',
    roman: 'V',
    promptLabel: 'Wingspan',
    src: '/assets/aistudio/5-Corvid-Wingspan_1fd71ab6.jpeg',
  },
];

export const SHEET_BY_CATEGORY: Record<CardCategory, SheetMeta> = CARD_SHEETS.reduce(
  (acc, sheet) => {
    acc[sheet.category] = sheet;
    return acc;
  },
  {} as Record<CardCategory, SheetMeta>,
);

export interface CardEntry {
  description: string;
  fact: string;
}

export interface BirdSpecies {
  id: string;
  name: string;
  latinName: string;
  col: number; // 0..3
  row: number; // 0..1
  wingspanAvgCm: number;
  wingspanRangeCm: string;
  cards: Record<CardCategory, CardEntry>;
  folklore: {
    title: string;
    origin: string;
    story: string;
  };
  fibs: string[];
}

export const CORVIDS: BirdSpecies[] = [
  {
    id: 'carrion-crow',
    name: 'Carrion Crow',
    latinName: 'Corvus corone',
    col: 0,
    row: 0,
    wingspanAvgCm: 93,
    wingspanRangeCm: '84–100 cm',
    cards: {
      body: {
        description:
          'A sturdy, medium-large crow clad entirely in glossy black plumage with a subtle greenish or purple sheen in sunlight. Its shape is neat and compact, lacking the shaggy throat feathers of a raven.',
        fact: 'Carrion crows can recognise individual human faces and remember whether a person was friendly or threatening for years.',
      },
      head: {
        description:
          'Smooth, evenly rounded crown with a thick, strong, all-black bill that stays feathered right down to its base—unlike an adult rook.',
        fact: 'Unlike rooks, carrion crows are usually seen alone or in pairs rather than in large noisy flocks.',
      },
      feet: {
        description:
          'Strong, scaly black legs and dark feet built for striding purposefully across fields, fence posts, and shorelines.',
        fact: 'Carrion crows sometimes drop hard-shelled nuts onto roads so passing cars crack them open, then wait for a safe gap to collect the meal.',
      },
      silhouette: {
        description:
          'Broad wings with neatly spread, finger-like primary feathers and a straight-edged or gently rounded square tail.',
        fact: 'In flight, a carrion crow beats its wings with steady, deliberate, rowing-like strokes and rarely glides for long.',
      },
      wingspan: {
        description:
          'Measures an average of 93 cm across (range 84–100 cm)—noticeably smaller than a raven, yet far larger than a jackdaw.',
        fact: 'A carrion crow will boldly mob birds of prey much larger than itself, including buzzards and red kites, to defend its territory.',
      },
    },
    folklore: {
      title: 'The Crow and the Pitcher',
      origin: 'Ancient Greek Fable',
      story:
        'In Aesop’s famous fable, a thirsty crow finds a pitcher with water too low to reach, so it drops pebbles inside one by one until the water rises to the brim. Modern scientists have proved that real crows can solve this exact water-displacement puzzle.',
    },
    fibs: [
      'Carrion crows migrate south to North Africa every autumn to escape the British winter.',
      'Adult carrion crows have a bare, pale grey patch of skin around the base of their beak.',
      'Carrion crows have bright crimson legs and feet during the breeding season.',
    ],
  },
  {
    id: 'rook',
    name: 'Rook',
    latinName: 'Corvus frugilegus',
    col: 1,
    row: 0,
    wingspanAvgCm: 90,
    wingspanRangeCm: '81–99 cm',
    cards: {
      body: {
        description:
          'Similar in size to a carrion crow with glossy, purple-sheened black plumage, but looks slightly untidier around the belly and thighs.',
        fact: 'An old countryside saying goes: “If you see a single crow in a field it’s a crow; if you see a flock of crows, they’re rooks.”',
      },
      head: {
        description:
          'Steeply peaked forehead leading to a slimmer, dagger-shaped bill. Adult rooks lose their facial feathers, revealing a distinctive bare, greyish-white patch of skin around the bill base.',
        fact: 'Rooks shed the feathers at the base of their beak at about one year old, which helps keep their face clean while probing muddy soil for worms.',
      },
      feet: {
        description:
          'Dark grey-black legs topped by loose, shaggy thigh feathers that look like baggy “trousers” when the bird walks through grass.',
        fact: 'Rooks nest together high in the treetops in noisy colonies called rookeries, sometimes containing hundreds of nests.',
      },
      silhouette: {
        description:
          'Slightly slimmer and looser-winged than a carrion crow, with a distinctly rounded, slightly wedge-shaped tail.',
        fact: 'During winter evenings, thousands of rooks and jackdaws gather together to perform swirling aerial roosting displays at dusk.',
      },
      wingspan: {
        description:
          'Averages 90 cm across (range 81–99 cm), with slightly narrower wings than a carrion crow and deeply splayed wingtips.',
        fact: 'Rooks in laboratory tests have bent straight pieces of wire into hooks to lift little buckets of food out of vertical tubes.',
      },
    },
    folklore: {
      title: 'Guardians of the Manor',
      origin: 'British Country Folklore',
      story:
        'Traditional British lore insists that a flourishing rookery brings good luck and prosperity to a village or great house. If the rooks suddenly abandon the trees, legend warns that misfortune will soon befall the estate.',
    },
    fibs: [
      'Rooks are strictly solitary birds that will never nest within a mile of another rook.',
      'Rooks build their nests underground in disused rabbit burrows along coastal cliffs.',
      'A rook has a piercing pale silver-blue eye and a bright white patch on its shoulders.',
    ],
  },
  {
    id: 'jackdaw',
    name: 'Jackdaw',
    latinName: 'Coloeus monedula',
    col: 2,
    row: 0,
    wingspanAvgCm: 68,
    wingspanRangeCm: '64–73 cm',
    cards: {
      body: {
        description:
          'Noticeably smaller and daintier than a crow or rook, with dark charcoal-grey underparts, a glossy black back, and a smart, upright posture.',
        fact: 'Jackdaws mate for life, and bonded pairs stay close together year-round, often gently preening each other’s feathers.',
      },
      head: {
        description:
          'Neat black cap contrasting sharply with a silvery-grey nape and cheeks, a short stubby black bill, and striking pale greyish-white eyes.',
        fact: 'Jackdaws are the only common British corvid with bright, pale silvery eyes, which help them communicate warnings to one another.',
      },
      feet: {
        description:
          'Slender black legs and nimble feet suited to perching on stone walls, chimney pots, cliffs, and church steeples.',
        fact: 'Jackdaws love nesting in cavities such as hollow trees, cliff crevices, and chimneys—sometimes stuffing chimneys with hundreds of twigs.',
      },
      silhouette: {
        description:
          'Compact and agile in the air, with narrower, pointed wings and a shorter, squared-off tail than a rook or crow.',
        fact: 'When a flock of jackdaws prepares to leave its winter roost, the birds hold a noisy “vote” by calling louder until a consensus is reached.',
      },
      wingspan: {
        description:
          'Averages 68 cm across (range 64–73 cm)—around a quarter smaller than a carrion crow, with brisk, energetic wingbeats.',
        fact: 'A jackdaw’s crisp, bounding flight is often accompanied by its familiar, cheerful “tchak!” contact call.',
      },
    },
    folklore: {
      title: 'The Borrowed Feathers',
      origin: 'Aesop’s Fables',
      story:
        'In one ancient tale, a vain jackdaw hoped to be crowned king of the birds by tucking fallen peacock feathers into its own plumage. When the other birds spotted the disguise, they plucked the stolen feathers away, leaving the jackdaw humbled.',
    },
    fibs: [
      'The jackdaw is the largest member of the crow family found in Britain.',
      'Jackdaws have a long, curved bright red beak used for digging beetle larvae from cliffs.',
      'Jackdaws are completely silent birds and only communicate by stamping their feet.',
    ],
  },
  {
    id: 'magpie',
    name: 'Magpie',
    latinName: 'Pica pica',
    col: 3,
    row: 0,
    wingspanAvgCm: 56,
    wingspanRangeCm: '52–60 cm',
    cards: {
      body: {
        description:
          'Unmistakably pied in bold black and white, with snowy belly and shoulder patches. Up close, the black plumage shimmers iridescent emerald-green, blue, and violet.',
        fact: 'The Eurasian magpie was the first non-mammal species ever shown to recognise its own reflection in a mirror.',
      },
      head: {
        description:
          'Sleek, glossy jet-black head with dark expressive eyes and a medium-sized, straight, sturdy black bill.',
        fact: 'Despite their famous nickname as “thieving magpies”, scientific tests found they are actually cautious of unfamiliar shiny objects rather than attracted to them.',
      },
      feet: {
        description:
          'Slim, agile black legs and gripping toes that let magpies hop briskly along lawns and balance effortlessly on thin garden twigs.',
        fact: 'Magpies build huge, untidy-looking nests with a domed roof made of thorny twigs to protect their eggs and chicks from predators.',
      },
      silhouette: {
        description:
          'Short, broad, rounded wings paired with an extraordinarily long, narrow, stepped (graduated) tail that makes up nearly half its length.',
        fact: 'A magpie’s long tail acts like a rudder, helping it twist sharply around trees and hedgerows when chasing off rivals.',
      },
      wingspan: {
        description:
          'Averages just 56 cm across (range 52–60 cm), producing a fluttery, slightly bouncy flight that flashes bright white wingtips.',
        fact: 'The name “magpie” blends “Mag” (an old nickname for Margaret) with “pie” meaning black-and-white—as in pied.',
      },
    },
    folklore: {
      title: 'One for Sorrow',
      origin: 'Traditional British Nursery Rhyme',
      story:
        'For centuries people in Britain have recited the counting rhyme “One for sorrow, two for joy, three for a girl, four for a boy…” upon spotting magpies. Many still salute a lone magpie and say “Good morning, Mr Magpie!” to ward off bad luck.',
    },
    fibs: [
      'Magpies have the widest wingspan of any British corvid, reaching up to 150 cm.',
      'Magpies never build a roof over their nests, preferring flat open scrapes on bare gravel.',
      'A magpie’s tail is unusually short and stubby, giving it a bat-like outline in flight.',
    ],
  },
  {
    id: 'jay',
    name: 'Jay',
    latinName: 'Garrulus glandarius',
    col: 0,
    row: 1,
    wingspanAvgCm: 55,
    wingspanRangeCm: '52–58 cm',
    cards: {
      body: {
        description:
          'The most colourful British corvid, wearing soft pinkish-brown plumage, a bold white rump visible in flight, and an electric sky-blue wing panel barred with black.',
        fact: 'A single jay can bury between 3,000 and 5,000 acorns every autumn and remember the exact locations of most of them all winter.',
      },
      head: {
        description:
          'Pale crown streaked with black feathers that it can raise into a spiky crest when alarmed, a pale face, and a bold thick black moustache stripe.',
        fact: 'Jays are gifted mimics and can imitate the calls of other birds—especially the mewing cry of a buzzard—to scare competitors away.',
      },
      feet: {
        description:
          'Unlike all the other British corvids, the jay has slender, warm pinkish-brown legs and feet adapted for gripping woodland branches.',
        fact: 'Forgotten acorns buried by jays sprout into thousands of new oak trees each year, making jays vital planters of Britain’s woodlands.',
      },
      silhouette: {
        description:
          'Short, rounded, broad wings and a fairly long, square-ended black tail, producing a buoyant, dipping flight between trees.',
        fact: 'The jay’s Latin name, Garrulus glandarius, literally translates to “chattering acorn-gatherer”.',
      },
      wingspan: {
        description:
          'Averages 55 cm across (range 52–58 cm)—the smallest average wingspan of all eight British corvids.',
        fact: 'Jays are shy woodland birds most often spotted flashing their bright white rump as they screech a harsh alarm call and dart into cover.',
      },
    },
    folklore: {
      title: 'The Woodland Watchman',
      origin: 'European Forest Lore',
      story:
        'Folklore honours the jay as the forest’s sentinel because its raucous screech alerts deer, foxes, and smaller birds the moment a human or predator steps beneath the canopy. In Celtic tradition, its bright blue feathers were treasured as charms of clarity.',
    },
    fibs: [
      'Jays are completely jet-black from head to tail with no coloured markings at all.',
      'Jays nest strictly on treeless sea cliffs and feed mainly on shore crabs.',
      'The jay has glossy black legs and feet just like a carrion crow.',
    ],
  },
  {
    id: 'raven',
    name: 'Raven',
    latinName: 'Corvus corax',
    col: 1,
    row: 1,
    wingspanAvgCm: 135,
    wingspanRangeCm: '120–150 cm',
    cards: {
      body: {
        description:
          'A colossal, buzzard-sized all-black bird with powerful shoulders, a heavy muscular build, and distinctive shaggy, pointed throat feathers called hackles.',
        fact: 'The raven is the largest member of the crow family—and the largest perching songbird in the entire world.',
      },
      head: {
        description:
          'Flatter-crowned than a crow, dominated by a massive, deep, slightly arched black bill clothed in thick bristles across its base.',
        fact: 'Ravens can live for over 20 years in the wild, and the famous captive ravens at the Tower of London have lived past 40.',
      },
      feet: {
        description:
          'Thick, powerful black legs and heavy, sharply clawed feet built for anchoring firmly onto windswept crags, boulders, and mountain ridges.',
        fact: 'Ravens love to play: they have been seen sliding down snowy slopes on their backs, tossing twigs to each other, and rolling upside down in mid-air.',
      },
      silhouette: {
        description:
          'Huge, long, broad wings with deeply slotted “fingers”, a long projecting neck, and a classic wedge- or diamond-shaped tail.',
        fact: 'In flight, a raven’s deep, booming “kronk-kronk” call and unmistakable diamond-shaped tail set it apart from a carrion crow.',
      },
      wingspan: {
        description:
          'An immense average of 135 cm across (range 120–150 cm)—roughly as wide as a common buzzard and more than twice the span of a jay.',
        fact: 'Ravens are skilled acrobatic flyers that frequently soar on mountain thermals and perform joyous barrel rolls during courtship.',
      },
    },
    folklore: {
      title: 'The Tower of London & Odin’s Spies',
      origin: 'British & Norse Mythology',
      story:
        'Legend holds that if the ravens ever leave the Tower of London, both the fortress and the kingdom will fall, so at least six are carefully cared for by the Ravenmaster. In Norse myth, the god Odin relied on two ravens—Huginn (Thought) and Muninn (Memory)—to bring him news from across the world.',
    },
    fibs: [
      'Ravens are slightly smaller than jackdaws and rarely have a wingspan above 60 cm.',
      'In flight, a raven has a deeply forked, swallow-like tail.',
      'Ravens are unable to soar and only ever fly in short low hops across garden lawns.',
    ],
  },
  {
    id: 'hooded-crow',
    name: 'Hooded Crow',
    latinName: 'Corvus cornix',
    col: 2,
    row: 1,
    wingspanAvgCm: 93,
    wingspanRangeCm: '84–100 cm',
    cards: {
      body: {
        description:
          'Identical in size and build to a carrion crow, but strikingly two-toned: a pale ash-grey back, breast, and belly paired with a glossy black head, bib, wings, and tail.',
        fact: 'Hooded crows are mainly found in northern and western Scotland, Ireland, and the Isle of Man, replacing carrion crows across those regions.',
      },
      head: {
        description:
          'Glossy black head and ragged-edged black throat “bib”, with a stout, slightly curved black bill that is feathered at the base.',
        fact: 'Until 2002, scientists classified the hooded crow and the carrion crow as the exact same species; they still occasionally interbreed where their ranges meet.',
      },
      feet: {
        description:
          'Sturdy, dark black legs and scaly toes well suited to walking across heather moorland, peat bogs, and rocky beaches.',
        fact: 'Coastal hooded crows carry mussels, crabs, and sea urchins high into the air and drop them onto flat rocks to smash the shells open.',
      },
      silhouette: {
        description:
          'Virtually identical in outline to a carrion crow: broad fingered wings and a square or gently rounded tail—though its pale grey body often catches the eye.',
        fact: 'In Scotland and Ireland, the hooded crow is affectionately known by local names such as the “hoodie” or “grey crow”.',
      },
      wingspan: {
        description:
          'Averages 93 cm across (range 84–100 cm), matching the carrion crow exactly, with the same steady, purposeful flapping flight.',
        fact: 'Hooded crows can pull up fishermen’s unattended lines set through ice holes using their beak and feet to steal bait and fish.',
      },
    },
    folklore: {
      title: 'The Banner of the Morrígan',
      origin: 'Irish & Celtic Mythology',
      story:
        'In Irish legend, the Morrígan—goddess of fate and battle—often shifted into the form of a hooded crow, called a badb, to hover above warriors. Because of its grey cloak and black hood, Highland folklore also nicknamed it the “Danish crow” after visiting seafarers.',
    },
    fibs: [
      'Hooded crows are common across central London parks and are absent from Ireland.',
      'A hooded crow is named for the bright red feathered crest tucked behind its ears.',
      'Hooded crows are completely pale grey all over, including their wings and head.',
    ],
  },
  {
    id: 'chough',
    name: 'Chough',
    latinName: 'Pyrrhocorax pyrrhocorax',
    col: 3,
    row: 1,
    wingspanAvgCm: 75,
    wingspanRangeCm: '68–80 cm',
    cards: {
      body: {
        description:
          'A sleek, slender, glossy jet-black crow (roughly jackdaw-sized) with a subtle blue-green sheen and bright scarlet highlights on its bill and legs.',
        fact: 'The red-billed chough is the rarest breeding crow in Britain, clinging mainly to wild coastal cliffs in Wales, Cornwall, the Isle of Man, and western Scotland.',
      },
      head: {
        description:
          'Small, neatly rounded glossy black head with a dramatic, long, slender, downward-curved bright red bill.',
        fact: 'The chough’s curved red beak acts like tweezers, letting it probe short, sheep-grazed coastal turf for ants, beetles, and leatherjacket grubs.',
      },
      feet: {
        description:
          'Unmistakable bright crimson-red legs and feet tipped with dark claws—no other British crow has red legs.',
        fact: 'Traditional livestock grazing is vital for choughs because sheep and cattle keep the cliff-top grass short enough for them to hunt insects.',
      },
      silhouette: {
        description:
          'Broad, rectangular wings with deeply separated, upturned primary “fingers” at the tips and a neat square-ended tail.',
        fact: 'Choughs are the finest acrobats of the crow family, plunging headlong in thrilling steep dives along gusty sea cliffs before swooping back up.',
      },
      wingspan: {
        description:
          'Averages 75 cm across (range 68–80 cm)—slightly broader-winged than a jackdaw, though with a light, buoyant grace in coastal winds.',
        fact: 'The bird’s name “chough” (pronounced “chuff”) echoes its ringing, cheerful “chee-ow!” call heard drifting above sea cliffs.',
      },
    },
    folklore: {
      title: 'The Spirit of King Arthur',
      origin: 'Cornish Legend',
      story:
        'According to Cornish folklore, King Arthur did not truly die after his final battle—instead, his spirit lives on inside the red-billed chough. The bird appears proudly on the Cornish coat of arms, and after vanishing from Cornwall for decades, choughs naturally returned to breed there in 2001.',
    },
    fibs: [
      'The chough is the most common garden bird in Britain, visiting almost every city feeder.',
      'Choughs have a short, straight, all-black bill and pale yellow legs.',
      'Choughs prefer to feed deep inside dense pine forests far away from the sea.',
    ],
  },
];

export const BIRD_BY_ID: Record<string, BirdSpecies> = CORVIDS.reduce(
  (acc, bird) => {
    acc[bird.id] = bird;
    return acc;
  },
  {} as Record<string, BirdSpecies>,
);
