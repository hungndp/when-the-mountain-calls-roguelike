// Content tables: 9 regions, 30 enemies, 48 gear pieces, 24 encounter kinds, 12 quest variants
// (3 quests x 4 seed variants), 24 achievements, 21 return-mutation kinds (3 per region),
// 9 named region wardens remembering 27 counted deeds (3 deed types each), weather, 5 status
// effects, 6 trap kinds, 4 shrine blessings, 6 crafting recipes, 12 lore lines.
// Every table entry carries a mechanical hook, not just a name: biomes gate, gear trades off, enemies behave.
export const REGIONS = [
  { name: 'Pilgrim Steps', biome: 'foothill', floor: '.', wall: '#', hazard: '~', gate: null, hue: '#9db38a', loot: ['rope', 'rations', 'sling', 'dagger', 'chalk', 'honey'], foes: ['goat', 'crow', 'marmot', 'ferret'], weather: ['clear', 'breeze', 'drizzle'], traps: ['snare', 'bellwire'] },
  { name: 'Pinefall Hollow', biome: 'pine forest', floor: '.', wall: 'T', hazard: '%', gate: null, hue: '#6fae6a', loot: ['axe', 'lantern', 'herbs', 'jerky', 'oil', 'whip'], foes: ['wolf', 'crow', 'bandit', 'serpent', 'shaman'], weather: ['pine shade', 'rain', 'mist'], traps: ['snare', 'thorn'] },
  { name: 'Lantern Caves', biome: 'dark cave', floor: '.', wall: '#', hazard: 'o', gate: { gear: 'lantern', alt: 'oil', label: 'dark: no lantern/oil = ambushes', cost: 'ambush risk' }, hue: '#8a7fd6', loot: ['pick', 'salt', 'shield', 'antidote', 'beads', 'mirror'], foes: ['bat', 'spider', 'wraith', 'mimic', 'wisp'], weather: ['still dark', 'drip', 'cold draft'], traps: ['pit', 'dart'] },
  { name: 'Scree of Bells', biome: 'scree slope', floor: ':', wall: '^', hazard: '*', gate: { gear: 'boots', alt: 'spikes', label: 'loose scree: no boots/spikes = stamina drain', cost: '-1 stamina/step' }, hue: '#c9a86a', loot: ['boots', 'spear', 'rations', 'hammer', 'spyglass', 'grapple'], foes: ['goat', 'eagle', 'bandit', 'ram', 'marmot', 'ibex'], weather: ['sun', 'gusts', 'dust'], traps: ['rockdrop', 'snare'] },
  { name: 'The Drowned Ford', biome: 'river ford', floor: '.', wall: '#', hazard: '~', gate: { gear: 'rope', alt: 'chalk', label: 'deep water: no rope/chalk-marked ford = swept back', cost: 'washed to bank' }, hue: '#5aa7c9', loot: ['cloak', 'herbs', 'amulet', 'crossbow', 'antidote', 'waterskin'], foes: ['eel', 'wolf', 'troll', 'toad', 'siren'], weather: ['river mist', 'rain', 'flood pulse'], traps: ['pit', 'thorn'] },
  { name: 'Ashen Terraces', biome: 'ash terraces', floor: '.', wall: '#', hazard: 'x', gate: { gear: 'cloak', alt: 'fur', label: 'ash wind: no cloak/fur = HP drain', cost: '-1 HP/6 turns' }, hue: '#d08a5a', loot: ['mail', 'flask', 'salt', 'oil', 'fur', 'tinderbox'], foes: ['imp', 'bandit', 'spider', 'cultist', 'harpy'], weather: ['ash fall', 'hot wind', 'ember drift'], traps: ['dart', 'rockdrop'] },
  { name: 'Glass Icefield', biome: 'icefield', floor: '.', wall: '#', hazard: '=', gate: { gear: 'crampons', alt: 'spikes', label: 'black ice: no crampons/spikes = slides', cost: 'slide 2 tiles' }, hue: '#a8d8e8', loot: ['crampons', 'bow', 'flask', 'spikes', 'fur', 'snowshoes'], foes: ['wolf', 'eagle', 'wraith', 'lynx', 'yeti', 'basilisk'], weather: ['snow', 'whiteout', 'hard frost'], traps: ['pit', 'rockdrop'] },
  { name: 'Shrine of Thin Air', biome: 'high shrine', floor: '.', wall: '#', hazard: '+', gate: { gear: 'amulet', alt: 'suncharm', label: 'thin air: no amulet/sun charm = weak strikes', cost: '-2 attack' }, hue: '#e0d28a', loot: ['sword', 'amulet', 'herbs', 'suncharm', 'beads', 'feather'], foes: ['wraith', 'imp', 'troll', 'cultist', 'yeti', 'shaman'], weather: ['thin wind', 'sun glare', 'bell calm'], traps: ['bellwire', 'thorn'] },
  { name: 'Summit of the Call', biome: 'summit', floor: '.', wall: '^', hazard: '*', gate: { gear: 'mail', alt: 'fur', label: 'summit cold: no mail/fur = HP drain', cost: '-1 HP/6 turns' }, hue: '#e8eef2', loot: ['sword', 'flask', 'shield', 'hammer', 'crossbow', 'halberd', 'pavise', 'mace', 'gambeson'], foes: ['troll', 'eagle', 'beast', 'lynx', 'ram', 'golem', 'harpy'], weather: ['summit gale', 'clear cold', 'storm'], traps: ['rockdrop', 'dart'] },
];
// 9 named region wardens (one per region, glyph Q). Each REMEMBERS 3 counted deed types —
// bargains kept, shrines cleansed, foes spared — 9 x 3 = 27 deed counters, shown in the panel
// and the death report; on the return pass each warden reacts to what it remembers.
export const WARDENS = [
  { name: 'Mara of the Steps', title: 'warden of Pilgrim Steps' },
  { name: 'Old Pinehand', title: 'warden of Pinefall Hollow' },
  { name: 'Sister Lumen', title: 'warden of Lantern Caves' },
  { name: 'Bram Bellringer', title: 'warden of Scree of Bells' },
  { name: 'Nix the Ferryman', title: 'warden of the Drowned Ford' },
  { name: 'Widow Ashka', title: 'warden of Ashen Terraces' },
  { name: 'Kjell Glassfoot', title: 'warden of Glass Icefield' },
  { name: 'Mother Thin-Air', title: 'warden of Shrine of Thin Air' },
  { name: 'The Last Caller', title: 'warden of Summit of the Call' },
];
export const DEED_TYPES = ['bargains', 'shrines', 'spared'];
// ai: charger thief pack bargain ambush venom mirror ranged burrow armored guardian
//     caller leaper spitter mimic chill hexer knockback constrictor golem snatcher siren
//     blink mender gaze (30 foes, each behaves)
export const ENEMIES = {
  goat:   { glyph: 'g', name: 'Bell Goat', hp: 6, atk: 2, ai: 'charger', note: 'charges in a straight line: sidestep it', loot: 'rations' },
  crow:   { glyph: 'c', name: 'Coin Crow', hp: 4, atk: 1, ai: 'thief', note: 'steals gold, then flees: bargain cheap', loot: 'gold' },
  wolf:   { glyph: 'w', name: 'Pass Wolf', hp: 9, atk: 3, ai: 'pack', note: 'stronger beside another wolf', loot: 'herbs' },
  bandit: { glyph: 'b', name: 'Toll Bandit', hp: 11, atk: 3, ai: 'bargain', note: 'takes a toll instead of a fight', loot: 'gold' },
  bat:    { glyph: 'v', name: 'Cave Bat', hp: 5, atk: 2, ai: 'ambush', note: 'drops from dark tiles beside you', loot: 'salt' },
  spider: { glyph: 's', name: 'Glass Spider', hp: 8, atk: 2, ai: 'venom', note: 'venom drains stamina each turn', loot: 'herbs' },
  wraith: { glyph: 'W', name: 'Thin-Air Wraith', hp: 10, atk: 4, ai: 'mirror', note: 'copies your weapon bonus: bare hands hurt it more', loot: 'amulet' },
  eagle:  { glyph: 'e', name: 'Scree Eagle', hp: 7, atk: 3, ai: 'ranged', note: 'strikes from 2 tiles: close or cover', loot: 'rations' },
  eel:    { glyph: '~', name: 'Ford Eel', hp: 8, atk: 3, ai: 'burrow', note: 'hides in water, lunges at the bank', loot: 'herbs' },
  troll:  { glyph: 'T', name: 'Bridge Troll', hp: 18, atk: 5, ai: 'armored', note: 'armored: sling/bow or terrain beats mail', loot: 'shield' },
  imp:    { glyph: 'i', name: 'Ash Imp', hp: 7, atk: 3, ai: 'ranged', note: 'throws ash: cloak halves it', loot: 'flask' },
  beast:  { glyph: 'B', name: 'The Called Beast', hp: 26, atk: 6, ai: 'guardian', note: 'guards the summit goal; fears bells/salt', loot: 'sword' },
  hermit: { glyph: 'h', name: 'Bell Hermit', hp: 8, atk: 1, ai: 'bargain', note: 'trades a true hint for food', loot: 'herbs' },
  mule:   { glyph: 'm', name: 'Lost Mule', hp: 10, atk: 1, ai: 'charger', note: 'panics toward hazards: calm it with rations', loot: 'rations' },
  marmot: { glyph: 'M', name: 'Marmot Caller', hp: 6, atk: 1, ai: 'caller', note: 'whistles kin in: kill/mark it before the pack answers', loot: 'jerky' },
  lynx:   { glyph: 'L', name: 'Lynx Leaper', hp: 9, atk: 4, ai: 'leaper', note: 'leaps past armor: terrain/high ground blunts it', loot: 'fur' },
  toad:   { glyph: 'f', name: 'Ford Toad', hp: 8, atk: 2, ai: 'spitter', note: 'spits venom from 2 tiles: antidote or close fast', loot: 'antidote' },
  mimic:  { glyph: 'C', name: 'Chest Mimic', hp: 12, atk: 4, ai: 'mimic', note: 'pretends to be loot: study it first, hammer cracks it', loot: 'gold' },
  yeti:   { glyph: 'Y', name: 'Yeti Chill', hp: 16, atk: 4, ai: 'chill', note: 'its cold chills you (-atk): fur/sun charm resist', loot: 'fur' },
  cultist:{ glyph: 'k', name: 'Ash Cultist', hp: 10, atk: 3, ai: 'hexer', note: 'hexes you (-def, dearer bargains): beads break it', loot: 'beads' },
  ram:    { glyph: 'r', name: 'Scree Ram', hp: 13, atk: 4, ai: 'knockback', note: 'butts you back a tile: fight with a wall behind you', loot: 'hammer' },
  serpent:{ glyph: 'S', name: 'Pine Serpent', hp: 10, atk: 3, ai: 'constrictor', note: 'constricts stamina each hit: dagger cuts free', loot: 'antidote' },
  golem:  { glyph: 'G', name: 'Summit Golem', hp: 22, atk: 5, ai: 'golem', note: 'stone slow but crushing: mace/hammer or terrain shove cracks it', loot: 'mace' },
  harpy:  { glyph: 'H', name: 'Ash Harpy', hp: 9, atk: 3, ai: 'snatcher', note: 'snatches a pack item and climbs: a whip drags it down', loot: 'feather' },
  siren:  { glyph: 'n', name: 'Ford Siren', hp: 9, atk: 2, ai: 'siren', note: 'its song drains stamina: bell/beads drown it out', loot: 'waterskin' },
  wisp:   { glyph: ':', name: 'Cave Wisp', hp: 6, atk: 3, ai: 'blink', note: 'blinks beside you each turn: study/mark pins it in place', loot: 'mirror' },
  shaman: { glyph: 'j', name: 'Bell Shaman', hp: 10, atk: 2, ai: 'mender', note: 'mends its kin each turn: drop the shaman first', loot: 'beads' },
  basilisk:{ glyph: 'Z', name: 'Glass Basilisk', hp: 12, atk: 4, ai: 'gaze', note: 'its gaze stiffens you (-stamina): mirror/pavise turns it aside', loot: 'mirror' },
  ferret: { glyph: 'u', name: 'Toll Ferret', hp: 5, atk: 1, ai: 'thief', note: 'pickpockets gold, then bolts: bargain cheap', loot: 'gold' },
  ibex:   { glyph: 'I', name: 'Summit Ibex', hp: 11, atk: 4, ai: 'charger', note: 'charges downhill in a line: sidestep, spear first', loot: 'grapple' },
};
// slot: weapon | armor | tool | charm | pack. weight forces choices: capacity is small on purpose.
export const GEAR = {
  sword:    { glyph: '/', name: 'Pilgrim Sword', slot: 'weapon', atk: 4, wt: 3, note: '+4 atk, heavy' },
  axe:      { glyph: '/', name: 'Pine Axe', slot: 'weapon', atk: 3, wt: 2, note: '+3 atk, fells pine walls' },
  spear:    { glyph: '/', name: 'Scree Spear', slot: 'weapon', atk: 3, wt: 3, note: '+3 atk, strikes chargers first' },
  bow:      { glyph: '}', name: 'Ice Bow', slot: 'weapon', atk: 3, wt: 2, note: '+3 atk, beats armor at range' },
  sling:    { glyph: '}', name: 'Shepherd Sling', slot: 'weapon', atk: 2, wt: 1, note: '+2 atk, cracks troll armor' },
  staff:    { glyph: '|', name: 'Bell Staff', slot: 'weapon', atk: 2, wt: 2, note: '+2 atk, beast fears its bell' },
  mail:     { glyph: '[', name: 'Summit Mail', slot: 'armor', def: 3, wt: 4, note: '+3 def, summit cold-proof' },
  shield:   { glyph: ']', name: 'Ford Shield', slot: 'armor', def: 2, wt: 3, note: '+2 def, blocks ranged' },
  cloak:    { glyph: '(', name: 'Ash Cloak', slot: 'armor', def: 1, wt: 1, note: '+1 def, ash-proof' },
  boots:    { glyph: '=', name: 'Scree Boots', slot: 'armor', def: 1, wt: 2, note: '+1 def, scree-proof' },
  lantern:  { glyph: '!', name: 'Cave Lantern', slot: 'tool', wt: 2, note: 'lights caves, ends ambush' },
  rope:     { glyph: '&', name: 'Ford Rope', slot: 'tool', wt: 2, note: 'crosses deep water safely' },
  crampons: { glyph: '*', name: 'Glass Crampons', slot: 'tool', wt: 2, note: 'grip on black ice' },
  pick:     { glyph: '7', name: 'Rock Pick', slot: 'tool', wt: 3, note: 'clears rockfall on return' },
  salt:     { glyph: '%', name: 'Shrine Salt', slot: 'tool', wt: 1, note: 'breaks curses, repels beast' },
  amulet:   { glyph: '"', name: 'Thin-Air Amulet', slot: 'charm', wt: 1, note: 'breathe at altitude' },
  bell:     { glyph: 'o', name: 'Pilgrim Bell', slot: 'charm', wt: 1, note: 'calms goats and the beast' },
  herbs:    { glyph: ',', name: 'Pass Herbs', slot: 'pack', wt: 1, use: 'heal 6 HP', note: 'press U: heal 6' },
  flask:    { glyph: '!', name: 'Ember Flask', slot: 'pack', wt: 1, use: 'burn foe 8', note: 'encounter: burn for 8' },
  rations:  { glyph: '%', name: 'Trail Rations', slot: 'pack', wt: 1, use: '+8 stamina', note: 'press U / bargain food' },
  gold:     { glyph: '$', name: 'Toll Gold', slot: 'pack', wt: 0, use: 'bargain', note: 'bargain currency' },
  map:      { glyph: '?', name: 'Clue Map', slot: 'charm', wt: 1, note: 'marks quest region on minimap' },
  key:      { glyph: '-', name: 'Shrine Key', slot: 'tool', wt: 1, note: 'opens shrine doors' },
  blanket:  { glyph: '_', name: 'Wool Blanket', slot: 'pack', wt: 2, use: 'rest safely', note: 'rest: heal, time passes' },
  dagger:   { glyph: '-', name: 'Mark Dagger', slot: 'weapon', atk: 2, wt: 1, note: '+2 atk, +3 vs a studied/marked foe, cuts constriction' },
  hammer:   { glyph: 't', name: 'Scree Hammer', slot: 'weapon', atk: 3, wt: 3, note: '+3 atk, cracks armor/mimics like ranged gear' },
  crossbow: { glyph: '}', name: 'Ford Crossbow', slot: 'weapon', atk: 4, wt: 3, note: '+4 atk, beats armor at range, heavy' },
  fur:      { glyph: '(', name: 'Yeti Fur Armor', slot: 'armor', def: 2, wt: 2, note: '+2 def, ash/summit/chill-proof (gate alternative)' },
  oil:      { glyph: '!', name: 'Lamp Oil', slot: 'pack', wt: 1, use: 'burn foe 6 / light caves', note: 'encounter burn 6; carried oil gates cave dark' },
  antidote: { glyph: ',', name: 'Toad Antidote', slot: 'pack', wt: 1, use: 'cure venom/chill/hex', note: 'press U: clears status effects' },
  jerky:    { glyph: '%', name: 'Marmot Jerky', slot: 'pack', wt: 1, use: 'heal 3 + stamina 4', note: 'press U / bargain food' },
  spyglass: { glyph: 'o', name: 'Brass Spyglass', slot: 'tool', wt: 1, note: 'study marks harder (+3) and reveals foe weakness' },
  spikes:   { glyph: '*', name: 'Climbing Spikes', slot: 'tool', wt: 1, note: 'scree/ice gate alternative, trap-safe footing' },
  suncharm: { glyph: '"', name: 'Sun Charm', slot: 'charm', wt: 1, note: 'thin-air gate alternative, resists chill/hex' },
  beads:    { glyph: 'o', name: 'Prayer Beads', slot: 'charm', wt: 1, note: 'hex-proof, shrine blessings last longer' },
  chalk:    { glyph: ';', name: 'Trail Chalk', slot: 'tool', wt: 1, note: 'marks ford/traps: flee +10%, traps revealed' },
  mace:     { glyph: 't', name: 'Warden Mace', slot: 'weapon', atk: 3, wt: 2, note: '+3 atk, +4 vs golems/armor' },
  whip:     { glyph: '~', name: 'Mule Whip', slot: 'weapon', atk: 2, wt: 1, note: '+2 atk, +3 vs harpies/snatchers, drags flyers down' },
  halberd:  { glyph: '/', name: 'Summit Halberd', slot: 'weapon', atk: 4, wt: 4, note: '+4 atk, reach blunts chargers, very heavy' },
  gambeson: { glyph: '(', name: 'Quilted Gambeson', slot: 'armor', def: 1, wt: 1, note: '+1 def, light, shrugs off thorns' },
  pavise:   { glyph: ']', name: 'Glass Pavise', slot: 'armor', def: 3, wt: 4, note: '+3 def, turns basilisk gaze and ranged aside' },
  grapple:  { glyph: '&', name: 'Scree Grapple', slot: 'tool', wt: 1, note: 'terrain shoves hit harder (+3 dmg, 85%)' },
  tinderbox:{ glyph: '!', name: 'Tinderbox', slot: 'pack', wt: 1, use: 'burn foe 5', note: 'encounter: burn for 5, lights wet wood' },
  mirror:   { glyph: '0', name: 'Polished Mirror', slot: 'tool', wt: 1, note: 'turns basilisk gaze aside, pins wisps' },
  snowshoes:{ glyph: '=', name: 'Snowshoes', slot: 'tool', wt: 1, note: 'ice/snow stamina-safe footing' },
  waterskin:{ glyph: '!', name: 'Ford Waterskin', slot: 'pack', wt: 1, use: '+6 stamina, clears chill', note: 'press U: +6 stamina, clears chill' },
  feather:  { glyph: '"', name: 'Falcon Feather', slot: 'charm', wt: 0, note: 'flee +5%, harpies respect it' },
  honey:    { glyph: '%', name: 'Pine Honey Cake', slot: 'pack', wt: 1, use: 'heal 5', note: 'press U: heal 5 / bargain food' },
};
// 3 quests x 4 seed variants = 12 quest variants; the seed picks quest AND variant.
export const QUESTS = [
  { id: 'relic', title: 'RECOVER THE RELIC', goal: 'the Sun Relic (*)', verb: 'take the Sun Relic, then return to Region 1',
    variants: ['the Sun Relic fell from a pilgrim shrine', 'a thief hid the Sun Relic high up', 'the Sun Relic calls in dreams', 'the wardens hid the Sun Relic from the Beast'] },
  { id: 'curse', title: 'BREAK THE CURSE', goal: 'the Cursed Shrine (+)', verb: 'reach the shrine with Shrine Salt, then return',
    variants: ['ash prayers cursed the shrine', 'the bell tolls backwards at night', 'thin air whispers the curse', 'a warden broke an oath at the shrine'] },
  { id: 'beast', title: 'DRIVE OUT THE BEAST', goal: 'the Called Beast (B)', verb: 'drive out the Beast (bell/salt help), then return',
    variants: ['the Beast blocks the summit road', 'the Beast answers every bell', 'the Beast hunts toll-takers', 'the Beast nests where the wardens pray'] },
];
export const ENCOUNTER_KINDS = [
  'ordinary foe', 'toll demand', 'ambush', 'pack hunt', 'ranged harassment',
  'hazard duel', 'thief snatch', 'guardian stand', 'panicked animal', 'hermit trade',
  'caller whistle', 'leaper pounce', 'spitter volley', 'mimic reveal', 'chill aura',
  'hex rite', 'ram charge', 'constrictor coil', 'golem grind', 'sky snatch',
  'siren song', 'wisp blink', 'shaman mending', 'basilisk gaze',
];
export const ACHIEVEMENTS = [
  ['first-steps', 'First Steps: reach Region 3'], ['halfway', 'Halfway Up: reach Region 5'],
  ['summit', 'Summit: reach Region 9'], ['quest-done', 'Quest Done: turn for home'],
  ['returned', 'Returned: finish a run alive'], ['bargainer', 'Bargainer: settle 3 encounters'],
  ['light-pack', 'Light Pack: win carrying under 8 weight'], ['no-death', 'Unbroken: win without dropping below 5 HP'],
  ['mark-master', 'Mark Master: study/mark 3 foes'], ['crafter', 'Crafter: craft 2 recipes (C)'],
  ['shrine-blessed', 'Shrine-Blessed: take a shrine blessing'], ['lore-reader', 'Lore Reader: read 3 lore stones'],
  ['trapwise', 'Trapwise: survive 3 traps'], ['hexbreaker', 'Hexbreaker: cure a status effect'],
  ['weathered', 'Weathered: cross 3 weather changes'], ['changed-pass', 'Changed Pass: return through 3 mutations/region'],
  ['warden-trusted', 'Warden-Trusted: one warden remembers 3 deeds'], ['deed-keeper', 'Deed-Keeper: 9 deeds remembered in all'],
  ['golem-breaker', 'Golem-Breaker: defeat a Summit Golem'], ['foe-spared', 'Merciful: spare 3 foes (flee/calm)'],
  ['pack-rat', 'Pack Rat: find 10 gear pieces'], ['slayer', 'Slayer: defeat 10 foes'],
  ['swift-feet', 'Swift Feet: flee 3 encounters clean'], ['homecoming', 'Homecoming: return alive with 9+ deeds remembered'],
];
// 21 return-mutation kinds; every region takes THREE on the way back (logged per region).
export const MUTATIONS = [
  'rockfall', 'flood', 'storm', 'migration', 'ice-melt', 'ash-fall', 'bell-toll', 'beast-tracks',
  'landslide', 'pine-fall', 'ford-rise', 'cave-in', 'whiteout', 'ember-rain', 'shrine-dark',
  'goat-herd', 'wisp-lights', 'shrine-bell', 'ford-ice', 'pine-smoke', 'summit-aurora',
];
export const STATUS_EFFECTS = ['venom', 'chill', 'hex', 'blessed', 'bleeding'];
export const TRAPS = {
  snare: { glyph: '^', name: 'snare trap', note: '-3 stamina unless chalk/spikes' },
  pit: { glyph: 'O', name: 'pit trap', note: '-2 HP, climb out' },
  thorn: { glyph: '#', name: 'thorn trap', note: 'bleeding unless cloak/fur' },
  dart: { glyph: '>', name: 'dart trap', note: '-2 HP unless shield' },
  rockdrop: { glyph: 'R', name: 'rockdrop trap', note: '-3 HP unless mail/fur' },
  bellwire: { glyph: 'o', name: 'bellwire trap', note: 'wakes every foe here' },
};
export const SHRINE_BLESSINGS = [
  ['wind', 'Wind Blessing: +6 stamina, flee +10%'], ['stone', 'Stone Blessing: +2 def for 20 turns'],
  ['sun', 'Sun Blessing: heal 8, clears chill/hex'], ['bell', 'Bell Blessing: foes bargain 2 gold cheaper'],
];
// Crafting (C key): 6 recipes from pack ingredients.
export const RECIPES = [
  { id: 'antidote', needs: ['herbs', 'salt'], label: 'herbs+salt -> Toad Antidote' },
  { id: 'flask', needs: ['oil', 'rations'], label: 'oil+rations -> Ember Flask' },
  { id: 'jerky', needs: ['rations', 'salt'], label: 'rations+salt -> Marmot Jerky' },
  { id: 'chalk', needs: ['salt', 'herbs'], label: 'salt+herbs -> Trail Chalk' },
  { id: 'beads', needs: ['gold', 'herbs'], label: 'gold+herbs -> Prayer Beads' },
  { id: 'blanket', needs: ['fur', 'rations'], label: 'fur+rations -> Wool Blanket' },
];
export const LORE = [
  'Lore: the pass was nine shrines before it was a road.', 'Lore: bells were hung so goats could find home in fog.',
  'Lore: a lantern left burning means a pilgrim still climbs.', 'Lore: scree remembers every footstep; walk soft.',
  'Lore: the ford takes a toll in rope, gold, or breath.', 'Lore: ash terraces were gardens before the burning.',
  'Lore: black ice sings under crampons at dawn.', 'Lore: thin air makes honest people of liars.',
  'Lore: the summit call is your own name, almost.', 'Lore: marmots whistle the weather a day early.',
  'Lore: a chest that breathes is never a chest.', 'Lore: chalk marks outlive the hand that drew them.',
];
export const CREDITS = 'Credits: original ASCII art & code, no external assets — every glyph drawn by this game.';
