export type GardenCardCategory = 'body' | 'sex' | 'food' | 'egg';

export interface GardenSheetSet {
  set: 1 | 2 | 3;
  body: string;
  sex: string;
  food: string;
  egg: string;
}

/**
 * Exact 4-column x 2-row sprite sheets (1344x756, 8:9 cells).
 */
export const GARDEN_SHEET_SETS: Record<1 | 2 | 3, GardenSheetSet> = {
  1: {
    set: 1,
    body: '/assets/aistudio/Set_1_-_Body_91b7ef04.jpeg',
    sex: '/assets/aistudio/Set_1_-_Sex_a9ab916f.jpeg',
    food: '/assets/aistudio/Set_1_-_food_65b9e9d2.jpeg',
    egg: '/assets/aistudio/Set_1_-_eggs_5b206bb0.jpeg',
  },
  2: {
    set: 2,
    body: '/assets/aistudio/Set_2_-Body_88f40ae9.jpeg',
    sex: '/assets/aistudio/Set_2_-_sex_07f22b82.jpeg',
    food: '/assets/aistudio/Set_2_-_food_79202ee7.jpeg',
    egg: '/assets/aistudio/Set_2_-_eggs_e5edfcaa.jpeg',
  },
  3: {
    set: 3,
    body: '/assets/aistudio/Set_3_body_54624e32.jpeg',
    sex: '/assets/aistudio/Set_3_-_sex_c560e8d6.jpeg',
    food: '/assets/aistudio/Set_3_-_food_83eaedba.jpeg',
    egg: '/assets/aistudio/Set_3_-_eggs_b153e240.jpeg',
  },
};

export const GARDEN_CATEGORY_META: Record<
  GardenCardCategory,
  { label: string; roman: string; promptLabel: string }
> = {
  body: { label: 'Garden Photo', roman: 'I', promptLabel: 'In the Garden' },
  sex: { label: 'Male & Female', roman: 'II', promptLabel: 'Spot the Sexes' },
  food: { label: 'Food & Beak', roman: 'III', promptLabel: 'What It Eats' },
  egg: { label: 'Egg Card', roman: 'IV', promptLabel: 'Eggs & Nesting' },
};

export interface GardenEggStats {
  appearance: string;
  sizeMm: string;
  season: string;
  clutch: string;
  incubation: string;
  lookalikeEggIds: string[];
}

export interface GardenFoodInfo {
  beakShape: string;
  beakExplanation: string;
  feedingTip: string;
  /** Birds whose food cards contrast sharply for the "Feed me" quiz. */
  distractorFoodIds: string[];
}

export interface GardenBird {
  id: string;
  name: string;
  latinName: string;
  set: 1 | 2 | 3;
  col: number; // 0..3
  row: number; // 0..1
  bodyFacts: string[];
  sexDiffHeading: 'Physical differences' | 'Behaviour differences';
  sexDiffText: string;
  food: GardenFoodInfo;
  egg: GardenEggStats;
  coolFacts: [string, string, string];
  /** Plausible body/sex fibs ONLY (no egg fibs). */
  fibs: [string, string];
  lookalikeBirdIds: string[];
}

export function getGardenSheetSrc(
  bird: GardenBird,
  category: GardenCardCategory,
): string {
  return GARDEN_SHEET_SETS[bird.set][category];
}

export const GARDEN_BIRDS: GardenBird[] = [
  /* -------------------------------- Set 1 --------------------------------- */
  {
    id: 'robin',
    name: 'Robin',
    latinName: 'Erithacus rubecula',
    set: 1,
    col: 0,
    row: 0,
    bodyFacts: [
      'Both sexes sing almost all year round—one of the very few UK garden birds to hold a winter territory by song.',
      'Often follows gardeners closely when soil is dug, hoping to snatch disturbed worms and grubs.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females look virtually identical in plumage. In winter both defend separate territories, while in spring the female chooses the nest site and incubates alone as the male feeds her.',
    food: {
      beakShape: 'Slender pointed bill',
      beakExplanation:
        'Its neat, pointed beak works like delicate tongs for snatching worms, beetles, mealworms, and soft red berries from soil and leaf litter.',
      feedingTip:
        'Offer live or soaked dried mealworms, suet pellets, and mild grated cheese on a low bird table or ground tray near shrubs.',
      distractorFoodIds: ['goldfinch', 'greenfinch', 'woodpigeon', 'bullfinch'],
    },
    egg: {
      appearance: 'Creamy white speckled with warm reddish-brown',
      sizeMm: '20 × 15 mm',
      season: 'Mar – Jun',
      clutch: '4 – 6 eggs',
      incubation: '12 – 14 days',
      lookalikeEggIds: ['great-tit', 'wren', 'coal-tit'],
    },
    coolFacts: [
      'Victorian postmen wore bright red coats and were nicknamed “robins”—which helped link robins to Christmas cards.',
      'Old British folklore claimed a robin’s chest turned red trying to fan a dying fire or pull a thorn from a wound.',
      'Robins often sing beside bright streetlights at midnight because artificial light tricks them into thinking dawn has arrived.',
    ],
    fibs: [
      'Male robins turn bright blue across the breast during the summer breeding season.',
      'Robins migrate to North Africa every autumn and never stay in UK gardens for winter.',
    ],
    lookalikeBirdIds: ['dunnock', 'chaffinch', 'wren'],
  },
  {
    id: 'blue-tit',
    name: 'Blue Tit',
    latinName: 'Cyanistes caeruleus',
    set: 1,
    col: 1,
    row: 0,
    bodyFacts: [
      'Famously agile acrobat that hangs upside down on peanut feeders and slender winter twigs.',
      'Feeds chicks on astonishing numbers of caterpillars—a single brood can consume around 10,000.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Males have a slightly brighter cobalt-blue crown (even brighter under UV light) and richer yellow belly than females, which look subtly softer and slightly duller.',
    food: {
      beakShape: 'Short fine tweezers bill',
      beakExplanation:
        'A stubby, precision bill lets it pluck tiny aphids and caterpillars off leaf undersides and pick soft sunflower hearts from hanging feeders.',
      feedingTip:
        'Hang mesh peanut feeders (unsalted), fat balls without plastic netting, and sunflower hearts high near a hedge for quick cover.',
      distractorFoodIds: ['woodpigeon', 'song-thrush', 'collared-dove', 'bullfinch'],
    },
    egg: {
      appearance: 'White with fine reddish-brown speckles around the broad end',
      sizeMm: '16 × 12 mm',
      season: 'Apr – May',
      clutch: '7 – 12 eggs',
      incubation: '13 – 15 days',
      lookalikeEggIds: ['coal-tit', 'long-tailed-tit', 'wren'],
    },
    coolFacts: [
      'Their blue crowns glow bright ultraviolet to other blue tits—a hidden colour signal human eyes cannot see.',
      'In the 1920s, blue tits taught themselves across Britain to peck open foil milk bottle tops for the cream underneath.',
      'Pairs often roost inside empty nest boxes during freezing nights, fluffing into tiny feather balls to trap body heat.',
    ],
    fibs: [
      'Blue tits are ground-nesters that scrape shallow hollows beneath garden hedges.',
      'Female blue tits have completely black heads with no blue cap at all.',
    ],
    lookalikeBirdIds: ['great-tit', 'coal-tit', 'siskin'],
  },
  {
    id: 'great-tit',
    name: 'Great Tit',
    latinName: 'Parus major',
    set: 1,
    col: 2,
    row: 0,
    bodyFacts: [
      'The UK’s largest tit, instantly recognisable by its glossy black hood, white cheeks, and loud “teacher-teacher” song.',
      'Clever problem-solver known to poke holes in milk bottle tops and pull at loose tree bark for insects.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'The male sports a broader, glossier jet-black stripe down the centre of his yellow breast that widens between his legs; the female’s stripe is narrower and often breaks up slightly.',
    food: {
      beakShape: 'Stout pointed bill',
      beakExplanation:
        'Stronger than a blue tit’s bill, it hammers open beechmast, hazelnuts, and tough black sunflower husks by clamping them beneath its feet.',
      feedingTip:
        'Fill hanging seed feeders with black sunflower seeds or sunflower hearts, plus suet blocks; leave some autumn beechmast beneath hedges.',
      distractorFoodIds: ['goldcrest', 'treecreeper', 'pied-wagtail', 'collared-dove'],
    },
    egg: {
      appearance: 'White blotched and spotted boldly with reddish-brown',
      sizeMm: '18 × 13 mm',
      season: 'Apr – May',
      clutch: '5 – 12 eggs',
      incubation: '13 – 14 days',
      lookalikeEggIds: ['nuthatch', 'robin', 'coal-tit'],
    },
    coolFacts: [
      'When cornered in a nest box, a great tit hisses and spreads its wings like a startled snake to scare off predators.',
      'Studies show great tits in noisy cities pitch their songs higher so traffic rumble does not drown them out.',
      'The country name “ox-eye” once referred to the great tit because of its bold, bright dark eye framed by white cheeks.',
    ],
    fibs: [
      'Great tits are smaller than blue tits and usually stay strictly inside dense pine forests.',
      'Female great tits have a completely plain white chest with zero central stripe.',
    ],
    lookalikeBirdIds: ['blue-tit', 'coal-tit', 'pied-wagtail'],
  },
  {
    id: 'coal-tit',
    name: 'Coal Tit',
    latinName: 'Periparus ater',
    set: 1,
    col: 3,
    row: 0,
    bodyFacts: [
      'Tiniest of the classic black-capped garden tits, dashing quickly to feeders before retreating to conifers.',
      'Caches surplus seeds in bark crevices and moss to survive lean winter days.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Sexes look very similar, though males generally show a slightly neater, deeper black bib and crisp white nape patch; females can appear faintly browner on the upper flanks.',
    food: {
      beakShape: 'Fine needle-tipped bill',
      beakExplanation:
        'Longer and slimmer than a blue tit’s, its delicate tip reaches between tight conifer cone scales to extract winged seeds and hiding spiders.',
      feedingTip:
        'Put out sunflower hearts, crushed peanuts, and pine nuts; planting a spruce, pine, or yew gives them natural shelter and cones.',
      distractorFoodIds: ['woodpigeon', 'song-thrush', 'blackbird', 'starling'],
    },
    egg: {
      appearance: 'White finely speckled with rusty reddish-brown dots',
      sizeMm: '15 × 11 mm',
      season: 'Apr – Jun',
      clutch: '7 – 11 eggs',
      incubation: '14 – 16 days',
      lookalikeEggIds: ['blue-tit', 'wren', 'long-tailed-tit'],
    },
    coolFacts: [
      'A single coal tit may hide thousands of seeds each autumn and still remember hundreds of stash spots weeks later.',
      'Its name comes from the old word “col” (charcoal) for its glossy black cap—not because it lived around coal fires.',
      'On feeders, coal tits dash in, grab one seed, and vanish immediately so bigger tits cannot bully them away.',
    ],
    fibs: [
      'Coal tits have bright canary-yellow chests like great tits.',
      'They lack the white stripe down the back of the head and neck.',
    ],
    lookalikeBirdIds: ['great-tit', 'blue-tit', 'pied-wagtail'],
  },
  {
    id: 'house-sparrow',
    name: 'House Sparrow',
    latinName: 'Passer domesticus',
    set: 1,
    col: 0,
    row: 1,
    bodyFacts: [
      'Sociable chatterer that nests in loose colonies under roof eaves, ivy, and terraced nest boxes.',
      'Takes regular dust baths on dry garden paths to clean oil and parasites from its feathers.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Easily told apart: males have a grey crown, chestnut nape, and bold black bib; females are warm sandy-brown all over with a neat pale eyebrow stripe and no black throat.',
    food: {
      beakShape: 'Thick conical grain bill',
      beakExplanation:
        'A chunky, triangular beak gives strong leverage for husking wheat, oats, and tough seed coats—while still snapping beetles to feed chicks.',
      feedingTip:
        'Scatter mixed seed (millet, oats, sunflower hearts) on a bird table or flat dish near dense evergreen hedging they can dive into.',
      distractorFoodIds: ['goldcrest', 'treecreeper', 'long-tailed-tit', 'pied-wagtail'],
    },
    egg: {
      appearance: 'White or pale grey heavily speckled with dark brown-grey',
      sizeMm: '22 × 16 mm',
      season: 'Apr – Aug',
      clutch: '3 – 5 eggs',
      incubation: '11 – 14 days',
      lookalikeEggIds: ['tree-sparrow', 'pied-wagtail', 'chaffinch'],
    },
    coolFacts: [
      'House sparrows have lived beside human settlements for roughly 10,000 years, spreading alongside early grain farming.',
      'The size of a male’s black throat bib acts like a badge of status—bigger bibs usually signal older, tougher males.',
      'In old country lore, a sparrow flying inside a house was considered a warning to stay vigilant about news arriving.',
    ],
    fibs: [
      'Male and female house sparrows both have bright chestnut caps and identical black bibs.',
      'House sparrows are strictly solitary and never feed together in groups.',
    ],
    lookalikeBirdIds: ['tree-sparrow', 'dunnock', 'chaffinch'],
  },
  {
    id: 'goldfinch',
    name: 'Goldfinch',
    latinName: 'Carduelis carduelis',
    set: 1,
    col: 1,
    row: 1,
    bodyFacts: [
      'A flock of goldfinches is called a “charm”—they love nyjer seed and dried teasel heads in autumn.',
      'Their delicate tweezers-like beak reaches right inside thistle and dandelion seed heads.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Very similar at a glance! Look closely at the crimson face: on males the red extends slightly past the back edge of the eye, while on females it stops right at the eye.',
    food: {
      beakShape: 'Long fine tweezer bill',
      beakExplanation:
        'Its narrow, tapering bill reaches straight between prickly teasel and thistle spines without getting stabbed, pulling out tiny oil-rich seeds.',
      feedingTip:
        'Hang a dedicated nyjer seed or sunflower heart feeder, and leave faded lavender, teasel, and thistle heads standing over winter.',
      distractorFoodIds: ['blackbird', 'song-thrush', 'woodpigeon', 'great-spotted-woodpecker'],
    },
    egg: {
      appearance: 'Very pale bluish-white with sparse fine purple-brown flecks',
      sizeMm: '17 × 13 mm',
      season: 'May – Jul',
      clutch: '4 – 6 eggs',
      incubation: '12 – 14 days',
      lookalikeEggIds: ['siskin', 'bullfinch', 'greenfinch'],
    },
    coolFacts: [
      'In medieval paintings, a goldfinch often symbolised resilience and tenderness because it feeds unharmed among thorny thistles.',
      'Their collective noun “charm” comes from the Old English “cirm,” meaning a joyful mingling of chatter and song.',
      'Goldfinches have surged in UK gardens since the 1990s thanks to people putting out nyjer seed and sunflower hearts.',
    ],
    fibs: [
      'Female goldfinches lack the bright yellow wing bar entirely and are plain brown.',
      'Goldfinches have heavy, curved black bills designed for cracking walnuts.',
    ],
    lookalikeBirdIds: ['siskin', 'chaffinch', 'greenfinch'],
  },
  {
    id: 'chaffinch',
    name: 'Chaffinch',
    latinName: 'Fringilla coelebs',
    set: 1,
    col: 2,
    row: 1,
    bodyFacts: [
      'Often hops beneath hanging feeders rather than perching on them, tidying up spilled seeds.',
      'Builds remarkably neat cup nests woven with moss and spider silk, camouflaged with flakes of lichen.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Strongly different: males wear a slate-blue cap and rosy salmon-pink breast; females are softly muted grey-brown—both flash bright double white wing bars in flight.',
    food: {
      beakShape: 'Versatile conical finch bill',
      beakExplanation:
        'A neat, triangular bill rotates and peels husks off beechmast and sunflower seeds while also picking juicy caterpillars for young chicks.',
      feedingTip:
        'Scatter sunflower hearts, rolled oats, or mixed seed beneath hanging feeders—chaffinches prefer hopping on tables and bare ground.',
      distractorFoodIds: ['goldcrest', 'treecreeper', 'pied-wagtail', 'song-thrush'],
    },
    egg: {
      appearance: 'Pale olive-green to bluish speckled with dark brown blotches',
      sizeMm: '20 × 15 mm',
      season: 'Apr – Jun',
      clutch: '4 – 5 eggs',
      incubation: '11 – 13 days',
      lookalikeEggIds: ['greenfinch', 'blackbird', 'bullfinch'],
    },
    coolFacts: [
      'Its Latin name “coelebs” means “bachelor”—named because in cold winters, female flocks migrate south while many males stay behind.',
      'Chaffinches develop regional “dialects” in their ending flourish, much like human accents across different British counties.',
      'Each winter, millions of Scandinavian chaffinches fly across the North Sea, swelling UK flocks dramatically.',
    ],
    fibs: [
      'Male chaffinches are plain brown while females have bright salmon-pink breasts.',
      'Chaffinches never show any white markings on their wings.',
    ],
    lookalikeBirdIds: ['bullfinch', 'house-sparrow', 'goldfinch'],
  },
  {
    id: 'dunnock',
    name: 'Dunnock',
    latinName: 'Prunella modularis',
    set: 1,
    col: 3,
    row: 1,
    bodyFacts: [
      'Often mistaken for a shy sparrow, this slender-billed bird creeps quietly under shrubs with a shuffling walk.',
      'Delivers a surprisingly sweet, brisk jingling song from the top of a small bush.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females look almost identical in soft grey and streaked brown. Behind their quiet looks, dunnocks have remarkably varied breeding partnerships—pairs, trios, and shared territories.',
    food: {
      beakShape: 'Fine slim insect bill',
      beakExplanation:
        'Its narrow, delicate beak easily picks tiny beetles, spiders, and small fallen seeds from damp moss and garden soil beneath bushes.',
      feedingTip:
        'Sprinkle fine pinhead oats, crushed sunflower hearts, or dried mealworms quietly along soil borders right next to dense shrubs.',
      distractorFoodIds: ['woodpigeon', 'nuthatch', 'great-spotted-woodpecker', 'bullfinch'],
    },
    egg: {
      appearance: 'Plain, spotless glossy turquoise-blue',
      sizeMm: '20 × 15 mm',
      season: 'Apr – Jul',
      clutch: '4 – 5 eggs',
      incubation: '12 – 13 days',
      lookalikeEggIds: ['starling', 'song-thrush', 'bullfinch'],
    },
    coolFacts: [
      'An older country name is “hedge sparrow,” though it is not a sparrow at all—it belongs to the accentor family.',
      'Cuckoos frequently target dunnock nests because dunnocks rarely eject an odd-looking egg even though their own are pure blue.',
      'Despite looking quiet and shy, male dunnocks flick their wings vigorously in spring to warn rivals off their patch.',
    ],
    fibs: [
      'Dunnocks have thick conical seed-cracking bills just like greenfinches.',
      'Male dunnocks grow a bold crimson chest patch every spring.',
    ],
    lookalikeBirdIds: ['house-sparrow', 'wren', 'robin'],
  },

  /* -------------------------------- Set 2 --------------------------------- */
  {
    id: 'long-tailed-tit',
    name: 'Long-tailed Tit',
    latinName: 'Aegithalos caudatus',
    set: 2,
    col: 0,
    row: 0,
    bodyFacts: [
      'Travels through gardens in bouncy, chirping family flocks—often like flying pink-and-black lollipops.',
      'Builds an astonishing stretchy dome nest out of moss, cobwebs, and up to 2,000 tiny feathers.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females share identical fluffy pink, black, and white plumage. After harsh winters, unsuccessful adults often help related pairs feed their chicks so the whole family succeeds.',
    food: {
      beakShape: 'Tiny stubby nipper bill',
      beakExplanation:
        'Its miniature bill cannot crack hard shells; instead it nips soft aphids, tiny spiders, caterpillars, and silky insect egg sacs off lichen-covered twigs.',
      feedingTip:
        'Hang rich, soft suet cakes or fat-block feeders in winter—they rarely touch hard seed mixes. Native lichen-rich shrubs help hugely.',
      distractorFoodIds: ['nuthatch', 'woodpigeon', 'collared-dove', 'house-sparrow'],
    },
    egg: {
      appearance: 'Tiny white oval faintly dusted with pale pinky-brown specks',
      sizeMm: '14 × 11 mm',
      season: 'Mar – May',
      clutch: '8 – 12 eggs',
      incubation: '13 – 18 days',
      lookalikeEggIds: ['blue-tit', 'coal-tit', 'treecreeper'],
    },
    coolFacts: [
      'On frosty winter nights, a whole family squeezes shoulder-to-shoulder along a twig—outer birds trade places inward so nobody freezes.',
      'Old rural nicknames include “bum-towel,” “bottle tit,” and “long-tailed mag,” describing its round, bottle-shaped mossy nest.',
      'Their nests stretch like tiny balloons as the chicks grow bigger because they are stitched together with elastic spider silk.',
    ],
    fibs: [
      'Long-tailed tits are fiercely solitary birds that chase away every member of their own species.',
      'Their tail makes up less than a quarter of their total body length.',
    ],
    lookalikeBirdIds: ['blue-tit', 'coal-tit', 'pied-wagtail'],
  },
  {
    id: 'wren',
    name: 'Wren',
    latinName: 'Troglodytes troglodytes',
    set: 2,
    col: 1,
    row: 0,
    bodyFacts: [
      'One of Britain’s commonest breeding birds, with a tiny cocked tail and an amazingly booming song for its size.',
      'Squeezes into dense woodpiles and nest boxes together during freezes—over 60 once packed into one box.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females wear the exact same barred russet-brown feathers. The male builds several domed moss nests across his territory, then sings loudly so a female inspects and lines her favourite.',
    food: {
      beakShape: 'Fine slightly curved bill',
      beakExplanation:
        'Shaped like fine forceps, its narrow, curved tip darts into bark cracks and leaf piles to grab spiders, earwigs, moths, and flies.',
      feedingTip:
        'Keep a small log pile, compost corner, or ivy hedge for natural bugs, and crumble tiny suet pellets or mealworms near ground cover in freezes.',
      distractorFoodIds: ['greenfinch', 'woodpigeon', 'collared-dove', 'bullfinch'],
    },
    egg: {
      appearance: 'White delicately sprinkled with reddish-brown specks',
      sizeMm: '17 × 13 mm',
      season: 'Apr – Jun',
      clutch: '5 – 8 eggs',
      incubation: '14 – 16 days',
      lookalikeEggIds: ['blue-tit', 'coal-tit', 'treecreeper'],
    },
    coolFacts: [
      'Celtic legend crowned the wren “King of All Birds” after it hid in an eagle’s feathers and hopped higher once the eagle tired.',
      'Until the 1950s, a tiny wren appeared on the back of the British farthing coin—Britain’s smallest bird on its smallest coin.',
      'Its voice produces roughly ten times more sound power per gram of body weight than a crowing cockerel.',
    ],
    fibs: [
      'Female wrens build all the nests while males never gather a single twig.',
      'Wrens have a very soft, quiet whisper call that can barely be heard across a garden.',
    ],
    lookalikeBirdIds: ['treecreeper', 'dunnock', 'robin'],
  },
  {
    id: 'greenfinch',
    name: 'Greenfinch',
    latinName: 'Chloris chloris',
    set: 2,
    col: 2,
    row: 0,
    bodyFacts: [
      'Chunky finch with a stout pale bill made for crushing sunflower hearts and rosehip seeds.',
      'Males perform lazy, fluttering butterfly-like song flights around garden trees in spring.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Males glow rich olive-green with bold lemon-yellow wing flashes and tail edges; females are softer, streakier grey-brown with paler yellow flashes.',
    food: {
      beakShape: 'Heavy thick conical bill',
      beakExplanation:
        'Built like miniature nutcrackers, its stout pale beak crushes tough black sunflower shells, peanuts, and tough rosehip or hawthorn berries.',
      feedingTip:
        'Offer black sunflower seeds, sunflower hearts, and peanuts in clean feeders—wash feeders weekly to help prevent finch disease.',
      distractorFoodIds: ['goldcrest', 'treecreeper', 'pied-wagtail', 'wren'],
    },
    egg: {
      appearance: 'Pale greenish-white speckled with purple-brown near the wide end',
      sizeMm: '21 × 15 mm',
      season: 'Apr – Jul',
      clutch: '4 – 6 eggs',
      incubation: '13 – 14 days',
      lookalikeEggIds: ['chaffinch', 'siskin', 'goldfinch'],
    },
    coolFacts: [
      'Listen in spring for a drawn-out, wheezy “dweeee” call from treetops—it sounds almost like a squeaky toy or breeze in wires.',
      'Greenfinches are famously bossy on seed feeders, flaring their yellow wing flashes to hold onto the best perch.',
      'Because they eat mostly seeds rather than insects, they swallow fine grit to help grind tough food inside their gizzard.',
    ],
    fibs: [
      'Greenfinches have long thin insect-catching bills like wrens.',
      'Male greenfinches are duller brown than females during the breeding season.',
    ],
    lookalikeBirdIds: ['siskin', 'goldfinch', 'chaffinch'],
  },
  {
    id: 'siskin',
    name: 'Siskin',
    latinName: 'Spinus spinus',
    set: 2,
    col: 3,
    row: 0,
    bodyFacts: [
      'Lively yellow-green finch that flocks into UK gardens in late winter when conifer cones run low.',
      'Hangs acrobatically from alder catkins and mesh feeders much like a tiny yellow tit.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Males are bright chartreuse-yellow with a neat black cap and tiny black chin spot; females lack the black cap and show greyer, heavily streaked backs and chests.',
    food: {
      beakShape: 'Sharp slender finch bill',
      beakExplanation:
        'A fine, pointed bill separates woody alder cone scales and birch catkins to tease out tiny winged seeds and nyjer seeds.',
      feedingTip:
        'Hang a nyjer seed tube or peanut mesh feeder late in winter (Feb–Apr) when natural alder cones run out across woods.',
      distractorFoodIds: ['blackbird', 'song-thrush', 'woodpigeon', 'nuthatch'],
    },
    egg: {
      appearance: 'Pale sky-blue lightly dotted with tiny dark brown specks',
      sizeMm: '16 × 12 mm',
      season: 'Apr – Jun',
      clutch: '3 – 5 eggs',
      incubation: '11 – 14 days',
      lookalikeEggIds: ['goldfinch', 'bullfinch', 'greenfinch'],
    },
    coolFacts: [
      'An old Scottish superstition nicknamed it the “barley bird” because flocks showed up right around spring barley sowing time.',
      'Siskins often travel astonishing distances—ringed birds caught in British gardens have turned up as far east as Russia.',
      'When nesting high in tall conifers, their tiny cup nests are so well hidden that people rarely spot them even in busy parks.',
    ],
    fibs: [
      'Female siskins sport the bold black crown cap while males are plain grey.',
      'Siskins are large ground-feeding thrushes closely related to blackbirds.',
    ],
    lookalikeBirdIds: ['greenfinch', 'goldfinch', 'blue-tit'],
  },
  {
    id: 'nuthatch',
    name: 'Nuthatch',
    latinName: 'Sitta europaea',
    set: 2,
    col: 0,
    row: 1,
    bodyFacts: [
      'The only UK bird able to walk straight DOWN a tree trunk headfirst as easily as climbing up.',
      'Wedges hazelnuts firmly into bark fissures before hammering them open with its dagger bill.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females share nearly identical blue-grey backs and peach-buff undersides (males show slightly deeper chestnut flanks). If a nest hole is too wide, the female plasters the entrance with wet mud to shrink it.',
    food: {
      beakShape: 'Long straight dagger bill',
      beakExplanation:
        'Shaped like a sturdy spike, it wedges hazelnuts and acorns tightly into rough bark cracks, then swings its whole body to hack them open.',
      feedingTip:
        'Offer whole shelled peanuts in strong wire mesh feeders or wedge sunflower hearts and hazelnuts near mature deciduous trees.',
      distractorFoodIds: ['goldcrest', 'pied-wagtail', 'long-tailed-tit', 'goldfinch'],
    },
    egg: {
      appearance: 'White boldly spotted with crisp chestnut-red blotches',
      sizeMm: '20 × 15 mm',
      season: 'Apr – May',
      clutch: '6 – 9 eggs',
      incubation: '13 – 18 days',
      lookalikeEggIds: ['great-tit', 'robin', 'treecreeper'],
    },
    coolFacts: [
      'Its name literally means “nut-hacker,” describing how it swings downward like a tiny pickaxe to split open tough shells.',
      'It spreads wet mud with its beak to seal nest box holes down to a tight fit—keeping larger starlings and squirrels out.',
      'Unlike woodpeckers, nuthatches do not prop themselves on stiff tails; they grip sideways using one strong foot above and one below.',
    ],
    fibs: [
      'Nuthatches can only climb upwards and always fly backwards off tree trunks.',
      'They weave delicate hanging baskets out of reeds over garden ponds.',
    ],
    lookalikeBirdIds: ['treecreeper', 'great-spotted-woodpecker', 'blue-tit'],
  },
  {
    id: 'bullfinch',
    name: 'Bullfinch',
    latinName: 'Pyrrhula pyrrhula',
    set: 2,
    col: 1,
    row: 1,
    bodyFacts: [
      'Shy, plump garden visitor that favours fruit-tree buds, blackberries, and ash keys rather than busy feeders.',
      'Its soft, melancholy piping call often reveals a pair moving quietly along a hedgerow.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'One of the clearest contrasts in the garden: males glow with a striking cherry-pink breast, while females wear a subtle warm taupe-brown chest—both share a neat black cap and white rump.',
    food: {
      beakShape: 'Rounded stubby bull bill',
      beakExplanation:
        'Short, wide, and domed like a tiny parrot’s beak, it cleanly snips off soft fruit blossom buds, hawthorn berries, and winged ash keys.',
      feedingTip:
        'Plant hawthorn, rowan, dog-rose, or honeysuckle for berries and seeds; occasionally they visit quiet trays stocked with sunflower hearts.',
      distractorFoodIds: ['pied-wagtail', 'treecreeper', 'goldcrest', 'starling'],
    },
    egg: {
      appearance: 'Clean pale blue lightly ringed with fine dark purple-brown dots',
      sizeMm: '20 × 15 mm',
      season: 'Apr – Jul',
      clutch: '4 – 5 eggs',
      incubation: '12 – 14 days',
      lookalikeEggIds: ['song-thrush', 'goldfinch', 'siskin'],
    },
    coolFacts: [
      'Pairs are famously devoted—staying together year-round and calling softly back and forth whenever hidden behind thick leaves.',
      'In Victorian times, bullfinches were prized as mimics that could learn to whistle entire folk tunes by ear.',
      'Old orchard growers once offered bounties for bullfinches because flocks loved snipping plum and pear flower buds in winter.',
    ],
    fibs: [
      'Female bullfinches have brighter cherry-pink breasts than males.',
      'Bullfinches travel in huge noisy flocks of hundreds over open lawn.',
    ],
    lookalikeBirdIds: ['chaffinch', 'robin', 'greenfinch'],
  },
  {
    id: 'tree-sparrow',
    name: 'Tree Sparrow',
    latinName: 'Passer montanus',
    set: 2,
    col: 2,
    row: 1,
    bodyFacts: [
      'Rarer and shyer cousin of the house sparrow, distinguished by its rich chocolate-brown cap and neat black cheek spot.',
      'Prefers rural gardens, hedgerows, and farmland nest boxes rather than busy town centres.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Unlike house sparrows, male and female tree sparrows look completely identical—both have chestnut caps and cheek spots. Both parents share equally in incubating the eggs and feeding the chicks.',
    food: {
      beakShape: 'Stout conical seed bill',
      beakExplanation:
        'A compact seed-eater’s beak efficiently strips oat husks, millet, and weed seeds, yet stays nimble enough to catch beetles for chicks.',
      feedingTip:
        'Scatter mixed farmyard seed, sunflower hearts, and crushed oats on a rural bird table near hedgerows, plus mount a nest box terrace.',
      distractorFoodIds: ['goldcrest', 'treecreeper', 'pied-wagtail', 'wren'],
    },
    egg: {
      appearance: 'Buff-white heavily blotched and marbled with dark brown',
      sizeMm: '19 × 14 mm',
      season: 'Apr – Aug',
      clutch: '4 – 6 eggs',
      incubation: '11 – 14 days',
      lookalikeEggIds: ['house-sparrow', 'pied-wagtail', 'blackbird'],
    },
    coolFacts: [
      'UK tree sparrow numbers dropped dramatically since the 1970s, making a garden sighting in winter a genuine thrill.',
      'In Japan, tree sparrows—not house sparrows—are the everyday garden bird celebrated in folk tales and woodblock prints.',
      'Often forms mixed winter flocks with yellowhammers and chaffinches along freshly ploughed or stubbled fields.',
    ],
    fibs: [
      'Male tree sparrows have bright grey crowns while females have no cheek spot.',
      'Only female tree sparrows ever sit on the eggs or carry food to chicks.',
    ],
    lookalikeBirdIds: ['house-sparrow', 'dunnock', 'chaffinch'],
  },
  {
    id: 'pied-wagtail',
    name: 'Pied Wagtail',
    latinName: 'Motacilla alba yarrellii',
    set: 2,
    col: 3,
    row: 1,
    bodyFacts: [
      'Darts gracefully across lawns, patios, and car parks, snapping up tiny flies while pumping its long tail.',
      'In winter, hundreds sometimes gather to roost together inside warm city-centre trees or reedbeds.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Breeding males have a crisp jet-black back, crown, and throat bib contrasting with snowy cheeks; females show a softer slate-grey back and slightly smaller dark throat patch.',
    food: {
      beakShape: 'Slim delicate insect bill',
      beakExplanation:
        'Long, fine, and light, it snaps up agile midges, flies, and damp-soil larvae mid-sprint along puddles, paths, and short lawns.',
      feedingTip:
        'Offer soaked mealworms, soft suet pellets, or mild grated cheese on a flat ground tray—plus keep a shallow bird bath nearby.',
      distractorFoodIds: ['woodpigeon', 'nuthatch', 'greenfinch', 'collared-dove'],
    },
    egg: {
      appearance: 'Greyish-white densely speckled with fine olive-grey spots',
      sizeMm: '21 × 15 mm',
      season: 'Apr – Jul',
      clutch: '4 – 6 eggs',
      incubation: '12 – 14 days',
      lookalikeEggIds: ['house-sparrow', 'tree-sparrow', 'blackbird'],
    },
    coolFacts: [
      'Britain’s black-backed race (“yarrellii”) is almost unique to the UK and Ireland—mainland European cousins look pale slate-grey.',
      'Old country folklore nicknamed it the “dishwasher” because of its bouncing tail near streams and stone washing-steps.',
      'Scientists believe constant tail-wagging may either startle hidden flies into taking wing or tell predators it is alert and fast.',
    ],
    fibs: [
      'Pied wagtails rarely leave thick conifer canopies and almost never walk on lawns.',
      'Their tail is stubby and held completely still when foraging.',
    ],
    lookalikeBirdIds: ['coal-tit', 'great-tit', 'long-tailed-tit'],
  },

  /* -------------------------------- Set 3 --------------------------------- */
  {
    id: 'starling',
    name: 'Starling',
    latinName: 'Sturnus vulgaris',
    set: 3,
    col: 0,
    row: 0,
    bodyFacts: [
      'Up close, its “black” feathers shimmer with iridescent purple and green gloss tipped in cream speckles.',
      'Brilliant vocal mimic capable of imitating car alarms, ringtones, curlews, and even lawnmowers.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'In spring breeding season, both sexes get bright yellow bills—look right at the base: males show a pale blue-grey base while females show a delicate pinky-peach base.',
    food: {
      beakShape: 'Sharp wedge-probing bill',
      beakExplanation:
        'It plunges its closed beak into turf, then pries it open with powerful jaw muscles (“open-bill probing”) to grab hidden leatherjackets and grubs.',
      feedingTip:
        'Put out suet pellets, fat cakes, dried mealworms, and soft fruit; avoid chemical lawn treatments so juicy soil grubs remain.',
      distractorFoodIds: ['goldfinch', 'siskin', 'treecreeper', 'woodpigeon'],
    },
    egg: {
      appearance: 'Plain glossy pale sky-blue with no speckles',
      sizeMm: '30 × 21 mm',
      season: 'Apr – Jun',
      clutch: '4 – 6 eggs',
      incubation: '12 – 13 days',
      lookalikeEggIds: ['dunnock', 'song-thrush', 'bullfinch'],
    },
    coolFacts: [
      'Every winter dusk, flocks perform swirling “murmurations” of tens of thousands—moving together to confuse diving falcons.',
      'Mozart kept a pet starling for three years that whistled the theme from his Piano Concerto in G major—with one cheekily altered sharp note.',
      'In autumn their dark bills wear pale brown speckles that gradually wear away by spring, revealing bright glossy feathers underneath.',
    ],
    fibs: [
      'Starlings only ever chirp one single note and cannot mimic other birds or sounds.',
      'In spring their bills turn jet-black with bright crimson tips.',
    ],
    lookalikeBirdIds: ['blackbird', 'song-thrush', 'pied-wagtail'],
  },
  {
    id: 'blackbird',
    name: 'Blackbird',
    latinName: 'Turdus merula',
    set: 3,
    col: 1,
    row: 0,
    bodyFacts: [
      'Famous for its rich, mellow fluting song heard at dawn and dusk across gardens from early spring.',
      'Listens and watches attentively across damp lawns before tugging out earthworms.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Classic contrast: males are glossy jet-black with a vivid orange-yellow bill and matching eye-ring; females are rich earthy brown with a mottled breast and duller brown-yellow bill.',
    food: {
      beakShape: 'Medium straight thrush bill',
      beakExplanation:
        'Long and sturdy enough to tug stubborn earthworms from turf, toss aside autumn leaves for beetles, and scoop soft fallen orchard apples.',
      feedingTip:
        'Place halved windfall apples, soaked raisins, mealworms, and suet pellets directly on the lawn or a low open table.',
      distractorFoodIds: ['goldfinch', 'siskin', 'collared-dove', 'goldcrest'],
    },
    egg: {
      appearance: 'Pale blue-green heavily freckled with reddish-brown',
      sizeMm: '29 × 21 mm',
      season: 'Mar – Jul',
      clutch: '3 – 5 eggs',
      incubation: '13 – 14 days',
      lookalikeEggIds: ['chaffinch', 'song-thrush', 'pied-wagtail'],
    },
    coolFacts: [
      'In cold weather, blackbirds sometimes “ant”—letting ants crawl through their wings so formic acid clears away itchy feather mites.',
      'Country weather lore said a blackbird singing softly inside winter rain meant mild spring weather was on its way.',
      'A blackbird’s bright orange-yellow beak turns deeper and richer with age and good health, signalling fitness to mates and rivals.',
    ],
    fibs: [
      'Female blackbirds are just as glossy jet-black as males, only slightly smaller.',
      'Blackbirds avoid lawns and exclusively eat dry sunflower seeds on hanging feeders.',
    ],
    lookalikeBirdIds: ['starling', 'song-thrush', 'dunnock'],
  },
  {
    id: 'song-thrush',
    name: 'Song Thrush',
    latinName: 'Turdus philomelos',
    set: 3,
    col: 2,
    row: 0,
    bodyFacts: [
      'Repeats each musical phrase two to four times in a row—an easy clue for separating its song from a blackbird’s.',
      'Uses favourite garden stones as “anvils” to smash open snail shells for food.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females look identical in warm olive-brown with crisp dark chest spots. The female alone lines the neat mud-cup nest with smooth damp wood pulp and incubates the clutch solo.',
    food: {
      beakShape: 'Slender thrush bill',
      beakExplanation:
        'Its neat bill grips slippery snails and whips them sideways against a favourite stone “anvil” to shatter the shells before eating.',
      feedingTip:
        'Skip chemical slug pellets completely! Leave a few flat stones, damp log corners, and berry shrubs so they control garden snails naturally.',
      distractorFoodIds: ['collared-dove', 'goldfinch', 'siskin', 'woodpigeon'],
    },
    egg: {
      appearance: 'Bright turquoise-blue boldly dotted with crisp black spots',
      sizeMm: '27 × 20 mm',
      season: 'Mar – Jul',
      clutch: '4 – 5 eggs',
      incubation: '12 – 14 days',
      lookalikeEggIds: ['starling', 'dunnock', 'bullfinch'],
    },
    coolFacts: [
      'The poet Robert Browning immortalised the song thrush as “the wise thrush,” singing each song twice over as if to prove its point.',
      'The nest bowl is plastered smooth like pottery using damp rotten wood pulp mixed with saliva—no grass lining inside!',
      'A keen gardener can often find a “thrush’s anvil” in flowerbeds by spotting tiny heaps of broken banded snail shells beside a stone.',
    ],
    fibs: [
      'Song thrushes have plain unspotted jet-black backs like male blackbirds.',
      'They crack acorns against tree branches instead of smashing snails on stones.',
    ],
    lookalikeBirdIds: ['blackbird', 'starling', 'dunnock'],
  },
  {
    id: 'collared-dove',
    name: 'Collared Dove',
    latinName: 'Streptopelia decaocto',
    set: 3,
    col: 3,
    row: 0,
    bodyFacts: [
      'Arrived naturally in the UK only in 1955, spreading swiftly into gardens across the entire country.',
      'Calls with a familiar rhythmic three-syllable “coo-COO-coo” from rooftops and chimneys.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females share identical pale buff-grey plumage with a crisp black half-collar on the nape. Pairs often stay bonded year-round and take strict shifts incubating the eggs.',
    food: {
      beakShape: 'Slim slightly curved dove bill',
      beakExplanation:
        'A light, gentle bill vacuums up loose wheat, barley, cracked maize, millet, and sunflower seeds swallowed whole from flat ground.',
      feedingTip:
        'Scatter mixed grain or small cracked seeds on a wide tray or lawn edge; provide a sturdy shallow bowl of fresh drinking water.',
      distractorFoodIds: ['song-thrush', 'treecreeper', 'goldcrest', 'blackbird'],
    },
    egg: {
      appearance: 'Smooth, glossy plain pure white',
      sizeMm: '30 × 23 mm',
      season: 'All year (peak Mar – Sep)',
      clutch: '2 eggs',
      incubation: '14 – 16 days',
      lookalikeEggIds: ['woodpigeon', 'great-spotted-woodpecker', 'long-tailed-tit'],
    },
    coolFacts: [
      'Unlike most UK birds that tip their heads back to swallow, doves dip their beaks and suck water straight up like using a straw.',
      'Their rapid westward sweep from the Balkans to Britain during the 1900s is one of Europe’s fastest natural bird colonisations.',
      'When perched on a television aerial, their monotonous “coo-COO-coo” is often mistaken for an owl by people new to garden birding.',
    ],
    fibs: [
      'Collared doves have been common UK garden residents for over 2,000 years.',
      'Males have a bright scarlet collar while females have no neck marking at all.',
    ],
    lookalikeBirdIds: ['woodpigeon', 'starling', 'song-thrush'],
  },
  {
    id: 'woodpigeon',
    name: 'Woodpigeon',
    latinName: 'Columba palumbus',
    set: 3,
    col: 0,
    row: 1,
    bodyFacts: [
      'The UK’s largest and commonest pigeon, easily spotted by its neat white neck patch and loud clattering wing take-off.',
      'Produces nutritious “crop milk” in its throat to feed newly hatched squabs.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females look practically alike in rosy-grey plumage with white wing bars. Both sexes share nest duties—males typically sit during the middle of the day while females take overnight.',
    food: {
      beakShape: 'Stout pigeon bill',
      beakExplanation:
        'A chunky, strong-gaped bill tears soft leaves like clover and cabbage and swallows whole acorns, beechmast, and winter berries.',
      feedingTip:
        'No need to put out special extras—they gladly graze spilled seed beneath feeders; net young brassicas if you grow veg!',
      distractorFoodIds: ['goldcrest', 'treecreeper', 'long-tailed-tit', 'pied-wagtail'],
    },
    egg: {
      appearance: 'Large, smooth plain pure white oval',
      sizeMm: '41 × 30 mm',
      season: 'Mar – Oct',
      clutch: '2 eggs',
      incubation: '16 – 17 days',
      lookalikeEggIds: ['collared-dove', 'great-spotted-woodpecker', 'starling'],
    },
    coolFacts: [
      'Their five-syllable song “coo-COO-coo, coo-coo” is traditionally remembered as “Take two cows, David… take!”',
      'They build famously flimsy twig nests—sometimes so thin you can look straight up from below and see their two white eggs.',
      'Woodpigeons gulp down acorns whole and store them in an expandable crop to digest peacefully while roosting high in trees.',
    ],
    fibs: [
      'Woodpigeons are smaller than collared doves and have a slim black neck ring.',
      'They take off in complete silent swoops just like owls.',
    ],
    lookalikeBirdIds: ['collared-dove', 'starling', 'blackbird'],
  },
  {
    id: 'great-spotted-woodpecker',
    name: 'Great Spotted Woodpecker',
    latinName: 'Dendrocopos major',
    set: 3,
    col: 1,
    row: 1,
    bodyFacts: [
      'Drums rapidly on resonant dead branches in spring—up to 20 strikes a second—to declare territory.',
      'Visits peanut and suet feeders regularly, clamping firmly onto bark with zygodactyl (two-forward, two-back) feet.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Super reliable spot! Adult males have a crisp bright red patch on the back of their black nape; adult females have a completely plain black nape with no red on the head.',
    food: {
      beakShape: 'Heavy chisel-spike bill',
      beakExplanation:
        'A straight, chisel-tipped beak drills straight into decaying bark to hook wood-boring grubs with its barbed tongue, and wedges cones and hazelnuts open.',
      feedingTip:
        'Hang sturdy metal peanut feeders or suet blocks—youngsters often arrive in June with their parents to learn how to feed.',
      distractorFoodIds: ['goldfinch', 'pied-wagtail', 'collared-dove', 'goldcrest'],
    },
    egg: {
      appearance: 'Plain glossy ivory-white with no markings',
      sizeMm: '26 × 19 mm',
      season: 'Apr – Jun',
      clutch: '4 – 7 eggs',
      incubation: '10 – 12 days',
      lookalikeEggIds: ['collared-dove', 'woodpigeon', 'long-tailed-tit'],
    },
    coolFacts: [
      'Its extra-long tongue wraps all the way around the back of its skull inside its head, cushioning the brain during rapid drumming.',
      'Country folklore nicknamed it the “rain-bird” because its sharp “kik!” calls often echo through woods before passing showers.',
      'It creates a neat “smithy” crack in deadwood where it clamps acorns, hazelnuts, and pine cones steady while chiselling out the kernels.',
    ],
    fibs: [
      'Adult female great spotted woodpeckers have a brighter red head patch than males.',
      'They make their nests from mud bowls balanced on flat garden fences.',
    ],
    lookalikeBirdIds: ['nuthatch', 'treecreeper', 'pied-wagtail'],
  },
  {
    id: 'goldcrest',
    name: 'Goldcrest',
    latinName: 'Regulus regulus',
    set: 3,
    col: 2,
    row: 1,
    bodyFacts: [
      'Joint smallest UK bird, weighing roughly the same as a 20p coin (5–6 grams).',
      'Flits constantly through conifer needles picking off microscopic aphids and spider eggs.',
    ],
    sexDiffHeading: 'Physical differences',
    sexDiffText:
      'Look at the bright crown stripe bordered in black: males flare a fiery tangerine-orange centre stripe, while females wear a pure lemon-yellow stripe.',
    food: {
      beakShape: 'Ultra-fine needle bill',
      beakExplanation:
        'Barely wider than a pin, its tiny beak probes tight spruce and pine needle bases to pick off microscopic aphids, mites, and winter spider eggs.',
      feedingTip:
        'Skip seed feeders—grow evergreen conifers or dense ivy where winter insects hide, and keep a shallow bird bath topped up in frosts.',
      distractorFoodIds: ['woodpigeon', 'greenfinch', 'nuthatch', 'great-spotted-woodpecker'],
    },
    egg: {
      appearance: 'Tiny warm cream egg dusted finely with pale buff speckles',
      sizeMm: '14 × 10 mm',
      season: 'Apr – Jul',
      clutch: '7 – 12 eggs',
      incubation: '15 – 17 days',
      lookalikeEggIds: ['treecreeper', 'long-tailed-tit', 'wren'],
    },
    coolFacts: [
      'Its scientific name “Regulus” means “little king” or “prince,” honouring its glowing fiery-gold crown stripe.',
      'Goldcrests fly across the wild North Sea each autumn—exhausted travellers sometimes rest right on fishing boats mid-crossing.',
      'To survive a single freezing UK night, a tiny goldcrest burns through a big chunk of its body weight and must hunt non-stop at dawn.',
    ],
    fibs: [
      'Goldcrests are plump woodland thrushes roughly the size of a starling.',
      'Females flash a bright orange crown while males have plain grey heads.',
    ],
    lookalikeBirdIds: ['siskin', 'greenfinch', 'wren'],
  },
  {
    id: 'treecreeper',
    name: 'Treecreeper',
    latinName: 'Certhia familiaris',
    set: 3,
    col: 3,
    row: 1,
    bodyFacts: [
      'Like a feathered mouse creeping upward in neat spirals, probing bark cracks with its fine curved bill.',
      'Uses stiff pointed tail feathers as a climbing prop, then swoops down to the base of the next tree.',
    ],
    sexDiffHeading: 'Behaviour differences',
    sexDiffText:
      'Males and females look identical in bark-patterned brown above and silky white below. They roost snugly inside soft bark hollows—and sometimes even in carved roost pockets inside sequoia trees.',
    food: {
      beakShape: 'Fine down-curved tweezers bill',
      beakExplanation:
        'Gently curved like curved forceps, it slips neatly into narrow vertical bark crevices to lift out hiding beetles, earwigs, and spiders.',
      feedingTip:
        'Treecreepers ignore regular seed tubes—smearing unsalted nut-butter or soft suet directly into rough tree bark can draw them in winter.',
      distractorFoodIds: ['woodpigeon', 'collared-dove', 'greenfinch', 'bullfinch'],
    },
    egg: {
      appearance: 'White speckled with neat clusters of rusty reddish-brown',
      sizeMm: '16 × 12 mm',
      season: 'Apr – Jun',
      clutch: '5 – 6 eggs',
      incubation: '13 – 15 days',
      lookalikeEggIds: ['goldcrest', 'wren', 'long-tailed-tit'],
    },
    coolFacts: [
      'Often called a “feathered mouse,” it even looks like a tiny rodent spiralling quietly up shaded trunks.',
      'In Britain, people carved roost pockets into giant imported sequoia trees because treecreepers discovered the soft spongy bark makes cosy beds.',
      'It nests neatly behind peeling strips of loose bark rather than inside round bird boxes.',
    ],
    fibs: [
      'Treecreepers always climb headfirst downwards like nuthatches.',
      'Male treecreepers grow vivid emerald-green wings during spring.',
    ],
    lookalikeBirdIds: ['wren', 'nuthatch', 'great-spotted-woodpecker'],
  },
];

export const GARDEN_BIRD_BY_ID: Record<string, GardenBird> = GARDEN_BIRDS.reduce(
  (acc, bird) => {
    acc[bird.id] = bird;
    return acc;
  },
  {} as Record<string, GardenBird>,
);
