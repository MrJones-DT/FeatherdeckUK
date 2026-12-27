export type RaptorCardType =
  | 'silhouette'
  | 'colouration'
  | 'perch'
  | 'head'
  | 'feet';

export type RaptorFamilyGroupId =
  | 'falcons'
  | 'true-hawks'
  | 'buzzards-eagles'
  | 'kites-harriers'
  | 'osprey'
  | 'owls';

export interface RaptorCardTypeMeta {
  id: RaptorCardType;
  label: string;
  shortLabel: string;
  summary: string;
}

export interface RaptorSpeciesSpec {
  slug: string;
  name: string;
  scientificName: string;
  familyId: RaptorFamilyGroupId;
  habitat: string;
  silhouetteDetail: string;
  colourationDetail: string;
  perchDetail: string;
  headDetail: string;
  feetDetail: string;
}

export interface RaptorFamilyGroup {
  id: RaptorFamilyGroupId;
  name: string;
  species: RaptorSpeciesSpec[];
}

export interface RaptorAssetSlot {
  id: string;
  filename: string;
  speciesSlug: string;
  speciesName: string;
  scientificName: string;
  familyId: RaptorFamilyGroupId;
  familyName: string;
  cardType: RaptorCardType;
  cardLabel: string;
  prompt: string;
}

export const RAPTOR_CARD_TYPES: RaptorCardTypeMeta[] = [
  {
    id: 'silhouette',
    label: 'Flight Silhouette',
    shortLabel: 'Silhouette',
    summary: 'Pure black underside silhouette against pale overcast UK sky.',
  },
  {
    id: 'colouration',
    label: 'Flight Colouration',
    shortLabel: 'Colour',
    summary: 'True underside plumage in flight against pale overcast UK sky.',
  },
  {
    id: 'perch',
    label: 'Body / Perch',
    shortLabel: 'Perch',
    summary: 'Full-body perched portrait in classic UK posture and habitat.',
  },
  {
    id: 'head',
    label: 'Head / Beak',
    shortLabel: 'Head',
    summary: 'Tight close-up profile showing head shape, eyes, cere, and bill.',
  },
  {
    id: 'feet',
    label: 'Feet / Talons',
    shortLabel: 'Feet',
    summary: 'Tight close-up of legs, feet, and talons gripping natural perch.',
  },
];

export const RAPTOR_FAMILY_GROUPS: RaptorFamilyGroup[] = [
  {
    id: 'falcons',
    name: 'Falcons',
    species: [
      {
        slug: 'kestrel',
        name: 'Kestrel',
        scientificName: 'Falco tinnunculus',
        familyId: 'falcons',
        habitat: 'open British grassy farmland and roadside hedgerow',
        silhouetteDetail:
          'Long pointed narrow falcon wings held flat, slender body, and a very long narrow tail fanned slightly with a distinctive rounded tip',
        colourationDetail:
          'Pale buff-cream heavily dark-streaked underbody and underwings, rufous-brown upperwing edges subtly visible, and a long pale grey-buff tail ending in a crisp broad black subterminal band with thin white tip',
        perchDetail:
          'Adult male UK Common Kestrel perched upright on a weathered wooden fence post overlooking rough grassland; chestnut black-spotted mantle, blue-grey head with faint dark moustachial stripe, pale streaked breast, and long tail extending well below wingtips',
        headDetail:
          'Compact rounded blue-grey head, dark brown eyes with pale yellow eye-ring, faint dark moustachial streak down cream cheek, bright yellow cere, and short notched hooked dark grey-blue falcon bill',
        feetDetail:
          'Slender bright yellow scaled legs and long agile yellow toes with sharp curved black talons gripping a lichen-flecked rough wooden fence post',
      },
      {
        slug: 'peregrine-falcon',
        name: 'Peregrine Falcon',
        scientificName: 'Falco peregrinus',
        familyId: 'falcons',
        habitat: 'rugged British sea cliff ledge above coastal turf',
        silhouetteDetail:
          'Classic powerful anchor-shaped falcon silhouette with broad triangular bases narrowing to crisp swept-back pointed wingtips, heavy barrel chest, and short neat tapered tail',
        colourationDetail:
          'Powerfully built underside showing crisp pale cream throat and upper breast grading into finely dark-barred buff belly and flanks, broad finely barred slate-grey-brown underwings with dark tips, and short neatly barred tapered tail',
        perchDetail:
          'Adult UK Peregrine Falcon perched powerfully upright on a mossy dark granite sea-cliff ledge; slate-blue upperparts, broad black helmet and heavy black moustachial stripe, pale cream breast cleanly barred below, sturdy broad-shouldered build',
        headDetail:
          'Deep slate-black hooded crown and broad black malar stripe sharply contrasting against a crisp white cheek and throat, large dark liquid eyes inside bright yellow eye-ring, vivid yellow cere, and short heavy hooked blue-black bill with distinct tomial tooth',
        feetDetail:
          'Sturdy stocky bright yellow heavily scaled falcon legs and large long bright yellow toes armed with heavy curved black talons gripping dark coastal cliff rock with pale lichen',
      },
      {
        slug: 'hobby',
        name: 'Hobby',
        scientificName: 'Falco subbuteo',
        familyId: 'falcons',
        habitat: 'British lowland heathland with scattered Scots pines',
        silhouetteDetail:
          'Extremely sleek swift-like falcon silhouette with very long narrow sickle-shaped curved pointed wings extending forward and outward, trim body, and neat medium-short slightly tapered tail',
        colourationDetail:
          'Crisp white underparts heavily marked with bold vertical black streaks down breast and flanks, unmistakable rich brick-rusty thighs and undertail coverts, densely barred narrow crescent-shaped underwings, and neat grey-barred tail',
        perchDetail:
          'Adult Eurasian Hobby perched alertly on a dry bare dead Scots pine branch on UK heathland; dark slate-grey back, sharply contrasting black moustache over white cheek, heavily black-streaked cream breast, bright rusty-red trousers, and long pointed wingtips extending past the tail tip',
        headDetail:
          'Neat slate-black cap, crisp white cheeks and throat split by a sharp narrow black moustachial stripe, dark soulful eyes with bright yellow orbital ring, yellow cere, and compact blue-black hooked bill',
        feetDetail:
          'Slender vivid yellow toes and legs emerging from rich rufous-red feathered thighs, sharp curved black talons gripping a weathered pale grey dead Scots pine twig',
      },
      {
        slug: 'merlin',
        name: 'Merlin',
        scientificName: 'Falco columbarius',
        familyId: 'falcons',
        habitat: 'upland British heather moorland with granite boulder',
        silhouetteDetail:
          'Compact stocky small falcon silhouette with relatively broad triangular pointed wings, short bullet-shaped body, and square-ended neat medium tail',
        colourationDetail:
          'Compact adult male underside with warm rufous-buff breast heavily streaked in dark brown, pale barred underwings with darker outer primaries, and neat blue-grey tail finished with a crisp broad black terminal band and narrow white tip',
        perchDetail:
          'Adult male UK Merlin perched alert and compact on a moss-speckled heather moorland boulder; steel blue-grey back, warm buff-orange streaked breast, subtle pale eyebrow, minimal dark malar mark, tail slightly shorter and squarer than a kestrel',
        headDetail:
          'Small neat slate-blue-grey crowned head with fine dark streaking, pale buff eyebrow over dark expressive eyes, very faint thin dark moustachial line, bright yellow cere, and dainty hooked dark blue-grey bill',
        feetDetail:
          'Dainty bright yellow scaled small falcon legs and slender yellow toes with fine curved needle-sharp black talons gripping damp lichen-covered grey moorland stone beside sprigs of purple heather',
      },
    ],
  },
  {
    id: 'true-hawks',
    name: 'True Hawks',
    species: [
      {
        slug: 'sparrowhawk',
        name: 'Sparrowhawk',
        scientificName: 'Accipiter nisus',
        familyId: 'true-hawks',
        habitat: 'damp British deciduous woodland edge',
        silhouetteDetail:
          'Classic agile woodland hawk silhouette with relatively short broad rounded wings pushed forward, distinctly separated spread outer finger feathers, slim body, and very long narrow straight-sided square-tipped tail',
        colourationDetail:
          'Fine crisp horizontal barring across underbody and underwings, pale throat and neatly spaced bold dark horizontal bands across a long narrow square-cornered tail',
        perchDetail:
          'Adult female UK Eurasian Sparrowhawk perched alertly on a mossy oak branch in quiet woodland; dark slate-grey-brown back, crisp white eyebrow line, tightly horizontally barred white-and-brown breast and belly, very long slender legs, and long barred square-ended tail',
        headDetail:
          'Flat-crowned dark slate-grey head with clean white supercilium stripe over a piercing bright yellow iris with dark pupil, greenish-yellow cere, and compact dark hooked raptor beak',
        feetDetail:
          'Extremely long slender stick-thin bright yellow legs and extraordinarily long thin yellow toes (notably long middle toe) with fine sharp curved black talons gripping a damp mossy oak branch',
      },
      {
        slug: 'goshawk',
        name: 'Goshawk',
        scientificName: 'Accipiter gentilis',
        familyId: 'true-hawks',
        habitat: 'mature British conifer and mixed woodland',
        silhouetteDetail:
          'Powerfully chested broad accipiter silhouette with wide rounded wings bulging at inner secondaries and tapering slightly at rounded tips, robust barrel torso, protruding small head, and long broad rounded-corner tail',
        colourationDetail:
          'Powerfully built broad underside showing dense neat greyish-brown horizontal barring across pale white chest and flanks, thick fluffy pure-white undertail coverts visible at tail base, finely barred broad pale underwings, and long tail with four dark broad bars',
        perchDetail:
          'Adult UK Northern Goshawk perched majestically on a thick mossy pine limb inside dense conifer forest; imposing heavy-chested build, dark slate-brown back, crisp broad white eyebrow flaring behind the eye, dark cheek patch, dense wavy horizontal grey barring below, fluffy white undertail puffs',
        headDetail:
          'Heavy powerful flat-crowned dark grey head marked by a bold bright white supercilium flaring broadly toward the nape, fiery amber-orange piercing eye, dark grey cheek, bright yellow cere, and robust curved dark slate beak',
        feetDetail:
          'Thick muscular robust yellow legs and powerful thick-toed bright yellow feet tipped with formidable long curved jet-black talons firmly clamping a rough bark-ridged Scots pine bough',
      },
    ],
  },
  {
    id: 'buzzards-eagles',
    name: 'Buzzards & Eagles',
    species: [
      {
        slug: 'common-buzzard',
        name: 'Common Buzzard',
        scientificName: 'Buteo buteo',
        familyId: 'buzzards-eagles',
        habitat: 'British patchwork pastureland hedgerow post',
        silhouetteDetail:
          'Classic broad medium-large soaring silhouette with wide blunt rectangular wings showing five clearly separated spread fingered primary tips, compact rounded head tucked low between shoulders, and short broad fanned rounded tail',
        colourationDetail:
          'Classic UK brown morph showing warm dark brown belly and flanks, pale blotchy cream chest band and U-shaped breast bib, clean pale inner primary panels contrasted against dark glossy carpal wrist patches and dark trailing edge, plus finely barred rounded tail with broader dark subterminal band',
        perchDetail:
          'UK Common Buzzard perched slightly hunched and heavy-shouldered on a weathered timber pasture fence post against soft rolling green fields; rich mid-brown plumage mottled with pale cream on chest and breast, warm dark eyes, short strong rounded tail, stout yellow unfeathered legs',
        headDetail:
          'Broad rounded chocolate-brown head lightly flecked with warm buff streaks, calm dark brown eyes under slight brow ridge, bright yellow cere and gape, and compact hooked grey-black beak',
        feetDetail:
          'Stout scaled bright yellow unfeathered lower legs and sturdy strong yellow toes with thick curved dark black talons gripping a weathered grey split-timber fence post with tufts of orange lichen',
      },
      {
        slug: 'golden-eagle',
        name: 'Golden Eagle',
        scientificName: 'Aquila chrysaetos',
        familyId: 'buzzards-eagles',
        habitat: 'Scottish Highland heather glen and rocky crag',
        silhouetteDetail:
          'Majestic colossal soaring eagle silhouette with immense long broad wings slightly pinched at the body and wider mid-wing, deeply slotted long spread primary fingers, prominently projecting small neck/head, and broad relatively long slightly rounded tail',
        colourationDetail:
          'Deep rich chocolate-brown adult underside with subtle warm tawny-golden sheen across wing coverts, uniform dark flight feathers with slight pale grey-brown mottling at base of tail feathers, and very broad long gently rounded tail',
        perchDetail:
          'Adult Scottish Golden Eagle standing regally on a heather-fringed Highland granite crag against misty moorland ridges; immense dark chestnut-brown plumage, unmistakable luminous golden-tawny lance-shaped nape hackles, heavily feathered brown trousered legs right down to the toes',
        headDetail:
          'Noble regal dark brown head crowned with glowing warm golden-tawny hackle feathers sweeping down the nape, intense deep amber-brown eye tucked beneath a fierce overhanging brow ridge, bright yellow cere, and massive deeply hooked slate-grey bill',
        feetDetail:
          'Legs densely feathered all the way down to the top of the foot in rich dark brown plumage, massive muscular golden-yellow scaly toes armed with huge thick curved black talons clamping weathered grey Highland granite rock',
      },
      {
        slug: 'white-tailed-eagle',
        name: 'White-tailed Eagle',
        scientificName: 'Haliaeetus albicilla',
        familyId: 'buzzards-eagles',
        habitat: 'Scottish coastal sea loch and weathered pine',
        silhouetteDetail:
          'Enormous unmistakable "flying barn door" silhouette with immensely long ultra-broad parallel-edged rectangular wings, long deeply splayed fingered wingtips, massive protruding thick head and heavy bill, and notably short compact wedge-shaped tail',
        colourationDetail:
          'Enormous broad warm mid-brown body and huge rectangular dark brown-edged underwings contrasting cleanly against a noticeably paler buff-brown hooded head and neck, plus a crisp short pure-white diamond wedge-shaped tail',
        perchDetail:
          'Adult UK White-tailed Eagle perched imposingly on a gnarled bare coastal Scots pine snag overlooking a slate sea loch; colossal broad-shouldered dark brown bulk, paler sandy-buff head and neck, giant bright yellow hooked beak, short pure-white wedge tail, and heavy bare bright yellow legs',
        headDetail:
          'Massive pale sandy-buff-brown head and neck with pale staring yellow iris under fierce flat brow ridge, unmistakable enormous heavy deeply arched bright butter-yellow beak and matching yellow cere',
        feetDetail:
          'Thick rugged bare unfeathered bright yellow legs and massive heavily scaled coarse yellow toes with thick curved black talons clamping damp mossy weathered grey driftwood pine branch',
      },
    ],
  },
  {
    id: 'kites-harriers',
    name: 'Kites & Harriers',
    species: [
      {
        slug: 'red-kite',
        name: 'Red Kite',
        scientificName: 'Milvus milvus',
        familyId: 'kites-harriers',
        habitat: 'British Chiltern rolling woodland valley edge',
        silhouetteDetail:
          'Graceful buoyant slender soaring silhouette with long narrow angled wings bent clearly back at the wrists with spread splayed outer fingers, slender elongated body, and unmistakable deeply forked triangular tail',
        colourationDetail:
          'Unmistakable vibrant rich foxy chestnut-red streaked body and inner underwings, dazzling bold crisp white outer wing patches framed cleanly by jet-black splayed wingtip fingers, pale grey head, and long bright rusty-orange deeply forked tail',
        perchDetail:
          'Adult UK Red Kite perched gracefully on a mossy oak bough above soft rolling wooded hills; pale silver-grey streaked head with piercing pale yellow eye, rich fiery rufous-chestnut streaked breast and scalloped warm brown back, long slender forked rusty tail extending clearly down',
        headDetail:
          'Refined slender pale ash-grey streaked head and crown with fine dark shaft streaks, sharp pale straw-yellow eye, vivid lemon-yellow cere and gape, and neat hooked jet-black beak',
        feetDetail:
          'Slender agile scaled bright yellow legs and small neat yellow toes tipped with sharp fine curved black talons gripping lichen-covered furrowed English oak bark',
      },
      {
        slug: 'marsh-harrier',
        name: 'Marsh Harrier',
        scientificName: 'Circus aeruginosus',
        familyId: 'kites-harriers',
        habitat: 'British lowland reedbed wetland post',
        silhouetteDetail:
          'Long slender buoyant wetland silhouette with long relatively narrow flat-to-slightly-rounded wings showing five crisp splayed fingered primary tips, slim elongated body, and long straight neat narrow tail',
        colourationDetail:
          'Classic adult male UK Marsh Harrier underside showing warm rich chestnut-brown streaked breast and belly, clean pale silver-grey secondary wing panels contrasted cleanly with neat jet-black outer wingtip fingers, pale creamy head, and uniform plain silver-grey tail',
        perchDetail:
          'Adult male UK Marsh Harrier perched atop a weathered grey wooden reedbed marker post amidst golden Phragmites reeds; rich warm dark-chocolate back and shoulders, pale grey-blue mid-wings with black tips, pale buff-streaked crown and throat, rusty belly, long slim yellow legs',
        headDetail:
          'Distinctive pale creamy-buff lightly dark-streaked crown and throat creating a subtle facial ruff frame, keen piercing golden-yellow eyes, slight olive-yellow cere, and trim sharply hooked slate-black bill',
        feetDetail:
          'Long thin slender bright yellow scaled wetland raptor legs and long slim agile yellow toes armed with sharp curved black talons gripping a weathered splintered reedbed wooden post',
      },
      {
        slug: 'hen-harrier',
        name: 'Hen Harrier',
        scientificName: 'Circus cyaneus',
        familyId: 'kites-harriers',
        habitat: 'British upland heather moorland hummock',
        silhouetteDetail:
          'Buoyant slender open-country silhouette with long narrow graceful wings featuring neatly spaced blunt-fingered wingtips, slim aerodynamic body, small rounded head, and very long narrow straight-edged square-tipped tail',
        colourationDetail:
          'Classic adult male UK Hen Harrier ("grey ghost") underside showing crisp pale silver-grey hood, throat, and chest cleanly meeting snowy pure-white belly and inner underwings, razor-sharp crisp jet-black outer wingtips, slim black trailing edge, and long pale grey tail',
        perchDetail:
          'Adult male UK Hen Harrier perched gracefully atop a low mossy heather peat hummock on an overcast upland moor; ghostly pale blue-grey upperparts, crisp contrasting solid black wingtips, bright pure-white rump hint and lower breast, long slender yellow legs, piercing yellow eyes',
        headDetail:
          'Crisp pale ash-blue-grey owl-like subtly rounded head and neck framing a faint pale grey facial disc, dazzling vivid lemon-yellow iris, tiny olive-yellow cere, and small delicate sharply hooked black bill',
        feetDetail:
          'Very long thin delicate bright yellow scaled legs and long dainty slender yellow toes with fine curved needle-sharp black talons gripping damp purple heather stems and peat moss',
      },
    ],
  },
  {
    id: 'osprey',
    name: 'Osprey',
    species: [
      {
        slug: 'osprey',
        name: 'Osprey',
        scientificName: 'Pandion haliaetus',
        familyId: 'osprey',
        habitat: 'Scottish lochside gnarled dead Scots pine snag',
        silhouetteDetail:
          'Distinctive gull-like giant soaring silhouette with very long relatively narrow wings sharply kinked backward at the wrists like an M-shape, long neatly spaced splayed finger tips, small neat head, and medium-short square-ended tail',
        colourationDetail:
          'Unmistakable dazzling snowy-white underbody with subtle dark speckling necklace across upper chest, crisp stark dark blackish-brown wrist carpal patches at each wing bend, clean white underwing coverts contrasted against finely barred pale grey flight feathers and dark wingtips, barred square tail',
        perchDetail:
          'Adult UK Osprey perched upright on a weathered bare gnarled Scots pine limb beside a calm misty highland loch; dark glossy sepia-brown back, crisp pure-white head crown with bold dark bandit eye-stripe, clean white breast with fine dark chest necklace, chunky pale blue-grey feathered legs',
        headDetail:
          'Brilliantly white rounded crown and throat bisected by a sharp bold chocolate-black eye-mask stripe running cleanly to the nape, slightly spiky tousled nape crest, bright vivid golden-yellow iris, pale blue-grey cere, and strong sharply hooked black fish-catching beak',
        feetDetail:
          'Unmistakably stout rugged pale blue-grey scaly legs and powerful rough-padded spiny blue-grey toes (showing reversible outer toe arrangement) tipped with huge glossy curved jet-black fish-gripping talons clamping weathered grey pine wood',
      },
    ],
  },
  {
    id: 'owls',
    name: 'Owls',
    species: [
      {
        slug: 'barn-owl',
        name: 'Barn Owl',
        scientificName: 'Tyto alba',
        familyId: 'owls',
        habitat: 'weathered British stone farm barn beam and lintel',
        silhouetteDetail:
          'Graceful buoyant silent-flight owl silhouette with long relatively broad gently bowed wings featuring soft rounded feathered tips, slim compact body, prominent large rounded head without ear tufts, and short square tail with slight leg trail',
        colourationDetail:
          'Unmistakable luminous ghostly pure-white heart-shaped face, snow-white breast and belly, ultra-pale creamy-white underwings faintly dusted with warm soft sandy-buff marbling and delicate pale wingtip barring',
        perchDetail:
          'Adult UK Barn Owl perched serenely inside a weathered rough stone barn doorway on an old oak timber beam; luminous pure-white heart-shaped facial disc, delicate warm golden-buff and pale silver-grey speckled upperparts, crisp silky pure-white underside, long white-feathered legs',
        headDetail:
          'Iconic crisp snowy pure-white heart-shaped facial disc delicately rimmed in pale buff-brown feathers, deep glossy jet-black expressive forward-facing rounded eyes, tiny delicate pale pink-ivory tucked hooked bill nestled inside the face feathers',
        feetDetail:
          'Long slender legs densely clad in silky snowy-white feathers tapering to sparsely bristled pale pinkish-grey scaled toes armed with sharp curved dark slate-grey talons gripping an aged rough-hewn weathered oak barn beam',
      },
      {
        slug: 'tawny-owl',
        name: 'Tawny Owl',
        scientificName: 'Strix aluco',
        familyId: 'owls',
        habitat: 'ancient British woodland ivy-clad oak hollow',
        silhouetteDetail:
          'Compact chunky woodland owl silhouette with broad deeply rounded short paddle-shaped wings, plump round barrel torso, conspicuously large round tuftless head tucked onto shoulders, and short neatly rounded tail',
        colourationDetail:
          'Warm mottled tawny-rufous and dark-umber streaked rounded underbody, broad richly barred pale buff and chocolate-brown rounded underwings with soft feathered trailing edges, short barred rounded tail',
        perchDetail:
          'Adult UK Tawny Owl (warm rufous-brown morph) nestled calmly on a mossy lip of a hollow ancient English oak tree framed by trailing green ivy; plump rounded tuftless silhouette, marbled chestnut-brown back with crisp white scapular shoulder spots, richly streaked buff belly',
        headDetail:
          'Large plush rounded tuftless head featuring warm russet-buff concentric facial discs edged in darker chestnut, huge luminous velvety coal-black forward-facing eyes, pale eyebrow ridge lines, and neat waxy pale yellow-horn curved bill',
        feetDetail:
          'Chunky compact toes fully feathered right down toward the talon tips in fluffy warm cream-and-buff speckled plumage, sturdy pale grey-horn curved sharp talons gripping mossy furrowed ancient oak bark',
      },
      {
        slug: 'little-owl',
        name: 'Little Owl',
        scientificName: 'Athene noctua',
        familyId: 'owls',
        habitat: 'British rural dry-stone wall and hawthorn fence post',
        silhouetteDetail:
          'Tiny compact plump silhouette with short stubby broad rounded wings, round squat body, distinctly flattened wide head lacking ear tufts, and very short neat squared-off stub tail',
        colourationDetail:
          'Compact tiny pale cream belly heavily streaked and blotched in warm mid-brown, short stubby heavily brown-and-buff barred rounded underwings, tiny stubby barred tail',
        perchDetail:
          'Tiny plump UK Little Owl perched bolt upright in daylight on a lichen-patched weathered timber pasture fence post beside a dry-stone wall; flat-crowned head with stern glare, earthy mid-brown back crisply dotted with bright white spots, streaked cream breast, bobbed tail',
        headDetail:
          'Distinctive flat-topped compact brown head finely dotted with white speckles, intense piercing bright lemon-yellow eyes beneath crisp stern angled white eyebrows giving a frowning glare, pale chin line, and neat small dull yellow-horn bill',
        feetDetail:
          'Short sturdy legs cloaked in wispy pale sandy-buff bristled feathers ending in compact dull grey-brown toes with fine neat dark curved talons gripping weathered grey split-rail fence timber',
      },
      {
        slug: 'short-eared-owl',
        name: 'Short-eared Owl',
        scientificName: 'Asio flammeus',
        familyId: 'owls',
        habitat: 'British coastal saltmarsh and moorland timber post',
        silhouetteDetail:
          'Graceful buoyant open-country owl silhouette with remarkably long slim gracefully tapered wings, trim slender body, rounded small tuftless-looking head in flight, and neat medium-short rounded tail',
        colourationDetail:
          'Warm creamy-ochre underwings cleanly displaying unmistakable crisp dark blackish-brown comma-shaped wrist patches and dusky wingtips, boldly vertical-streaked buff chest fading cleanly into very lightly streaked pale cream belly, crisp pale tail bands',
        perchDetail:
          'Adult UK Short-eared Owl perched alertly in soft daylight on a weathered grey moorland fence post above golden tussock grass; intricately marbled tawny-buff and espresso-brown back, heavily streaked chest contrasting with clean buff lower belly, tiny barely raised ear tufts, glowing eyes',
        headDetail:
          'Warm tawny-buff streaked rounded head with ultra-short barely visible dark ear tufts, intense blazing golden-yellow eyes encircled unmistakably by sooty dramatic dark mascara feather rings, crisp white facial highlight around small tucked black bill',
        feetDetail:
          'Plush stout legs densely cloaked in soft warm buff-cream feathers right down over the upper toes, sharp glossy curved jet-black talons gripping a damp lichen-speckled wooden moorland fence post',
      },
      {
        slug: 'long-eared-owl',
        name: 'Long-eared Owl',
        scientificName: 'Asio otus',
        familyId: 'owls',
        habitat: 'dense British Scots pine and hawthorn conifer roost',
        silhouetteDetail:
          'Slender buoyant woodland-edge owl silhouette with long graceful relatively narrow softly tapered wings, slim trim elongated body, neat rounded head in flight (ear tufts tucked flat), and neat medium barred tail',
        colourationDetail:
          'Warm ochre-buff and cinnamon-washed underside intricately covered with bold dark vertical streaks crossed by fine delicate horizontal barring, distinct soft dark comma marks at each wrist fold, neatly barred dusky outer wingtips, slender banded tail',
        perchDetail:
          'Adult UK Long-eared Owl perched bolt-upright and slender close against the flaky bark trunk of a dense Scots pine conifer roost; unmistakable tall prominent erect feathered ear tufts, intricate bark-like grey-brown and warm orange-buff mottled plumage, cross-barred pale belly',
        headDetail:
          'Narrow elegant head crowned with prominent tall erect dark-edged feathered ear tufts rising straight upward, warm rusty-orange facial disc bordered cleanly in fine crisp white-and-black rims, piercing glowing fiery orange-amber eyes, and small tucked black bill',
        feetDetail:
          'Legs and feet warmly muffled in thick soft plain sandy-ochre plumage right down to the talon bases, slender curved sharp dark slate-black talons gripping a scaly bark-ridged Scots pine conifer branch',
      },
    ],
  },
];

export function getRaptorAssetFilename(
  speciesSlug: string,
  cardType: RaptorCardType,
): string {
  return `raptor-${speciesSlug}-${cardType}.png`;
}

export function buildRaptorPrompt(
  species: RaptorSpeciesSpec,
  cardType: RaptorCardType,
): string {
  const sharedRules =
    'Realistic UK wildlife photography, natural soft overcast British lighting, sharp photographic detail, authentic plumage and anatomy, consistent 1:1 square aspect ratio composition, zero text, zero labels, zero borders, zero watermarks, zero signatures.';

  switch (cardType) {
    case 'silhouette':
      return `Pure solid black flight silhouette of an adult UK ${species.name} (${species.scientificName}) seen from directly underneath against a clean pale overcast UK grey-white sky. Full wingspan completely visible with generous margin around wingtips and tail, bird centered and flying straight upward toward the top edge of the frame. Shape details: ${species.silhouetteDetail}. No shading, no feather colours, pure crisp black silhouette only. ${sharedRules}`;
    case 'colouration':
      return `Realistic underside photograph of an adult UK ${species.name} (${species.scientificName}) in soaring flight directly overhead against a soft pale overcast UK sky. Full wingspan spread and completely inside the frame with comfortable sky margin, bird centered and flying straight upward toward the top edge. Accurate underside plumage markings: ${species.colourationDetail}. ${sharedRules}`;
    case 'perch':
      return `Full-body perched wildlife portrait of an adult UK ${species.name} (${species.scientificName}) in classic natural posture set in ${species.habitat}. Soft natural depth of field with authentic muted overcast British backdrop, whole bird including tail tip and feet cleanly framed with breathing room. ${species.perchDetail}. ${sharedRules}`;
    case 'head':
      return `Tight close-up profile headshot photograph of an adult UK ${species.name} (${species.scientificName}) focusing tightly on the head, crown, eyes, cere, and hooked beak against a softly blurred natural British habitat background. ${species.headDetail}. ${sharedRules}`;
    case 'feet':
      return `Tight macro close-up wildlife photograph of the legs, feet, and talons of an adult UK ${species.name} (${species.scientificName}) firmly gripping a natural perch matching ${species.habitat}. Softly blurred natural British background, crisp focus on leg feathering or scales, toe proportions, and curved talons. ${species.feetDetail}. ${sharedRules}`;
  }
}

export const ALL_RAPTOR_ASSET_SLOTS: RaptorAssetSlot[] = RAPTOR_FAMILY_GROUPS.flatMap(
  (family) =>
    family.species.flatMap((species) =>
      RAPTOR_CARD_TYPES.map((cardMeta) => ({
        id: `${species.slug}:${cardMeta.id}`,
        filename: getRaptorAssetFilename(species.slug, cardMeta.id),
        speciesSlug: species.slug,
        speciesName: species.name,
        scientificName: species.scientificName,
        familyId: family.id,
        familyName: family.name,
        cardType: cardMeta.id,
        cardLabel: cardMeta.label,
        prompt: buildRaptorPrompt(species, cardMeta.id),
      })),
    ),
);

export const RAPTOR_FILENAME_TO_SLOT_ID: ReadonlyMap<string, string> = new Map(
  ALL_RAPTOR_ASSET_SLOTS.map((slot) => [slot.filename.toLowerCase(), slot.id]),
);

export function matchRaptorSlotByFilename(filename: string): RaptorAssetSlot | null {
  const normalized = filename.trim().toLowerCase().replace(/^.*[/\\]/, '');
  const slotId = RAPTOR_FILENAME_TO_SLOT_ID.get(normalized);
  if (!slotId) return null;
  return ALL_RAPTOR_ASSET_SLOTS.find((slot) => slot.id === slotId) ?? null;
}
