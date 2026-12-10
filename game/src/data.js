// Content tables: nine regions, fourteen enemies, twenty-four gear pieces, ten encounter kinds, three quests.
// Every table entry carries a mechanical hook, not just a name: biomes gate, gear trades off, enemies behave.
export const REGIONS = [
  { name: 'Pilgrim Steps', biome: 'foothill', floor: '.', wall: '#', hazard: '~', gate: null, hue: '#9db38a', loot: ['rope', 'rations', 'sling'], foes: ['goat', 'crow'] },
  { name: 'Pinefall Hollow', biome: 'pine forest', floor: '.', wall: 'T', hazard: '%', gate: null, hue: '#6fae6a', loot: ['axe', 'lantern', 'herbs'], foes: ['wolf', 'crow', 'bandit'] },
  { name: 'Lantern Caves', biome: 'dark cave', floor: '.', wall: '#', hazard: 'o', gate: { gear: 'lantern', label: 'dark: no lantern = ambushes', cost: 'ambush risk' }, hue: '#8a7fd6', loot: ['pick', 'salt', 'shield'], foes: ['bat', 'spider', 'wraith'] },
  { name: 'Scree of Bells', biome: 'scree slope', floor: ':', wall: '^', hazard: '*', gate: { gear: 'boots', label: 'loose scree: no boots = stamina drain', cost: '-1 stamina/step' }, hue: '#c9a86a', loot: ['boots', 'spear', 'rations'], foes: ['goat', 'eagle', 'bandit'] },
  { name: 'The Drowned Ford', biome: 'river ford', floor: '.', wall: '#', hazard: '~', gate: { gear: 'rope', label: 'deep water: no rope = swept back', cost: 'washed to bank' }, hue: '#5aa7c9', loot: ['cloak', 'herbs', 'amulet'], foes: ['eel', 'wolf', 'troll'] },
  { name: 'Ashen Terraces', biome: 'ash terraces', floor: '.', wall: '#', hazard: 'x', gate: { gear: 'cloak', label: 'ash wind: no cloak = HP drain', cost: '-1 HP/6 turns' }, hue: '#d08a5a', loot: ['mail', 'flask', 'salt'], foes: ['imp', 'bandit', 'spider'] },
  { name: 'Glass Icefield', biome: 'icefield', floor: '.', wall: '#', hazard: '=', gate: { gear: 'crampons', label: 'black ice: no crampons = slides', cost: 'slide 2 tiles' }, hue: '#a8d8e8', loot: ['crampons', 'bow', 'flask'], foes: ['wolf', 'eagle', 'wraith'] },
  { name: 'Shrine of Thin Air', biome: 'high shrine', floor: '.', wall: '#', hazard: '+', gate: { gear: 'amulet', label: 'thin air: no amulet = weak strikes', cost: '-2 attack' }, hue: '#e0d28a', loot: ['sword', 'amulet', 'herbs'], foes: ['wraith', 'imp', 'troll'] },
  { name: 'Summit of the Call', biome: 'summit', floor: '.', wall: '^', hazard: '*', gate: { gear: 'mail', label: 'summit cold: no mail = HP drain', cost: '-1 HP/6 turns' }, hue: '#e8eef2', loot: ['sword', 'flask', 'shield'], foes: ['troll', 'eagle', 'beast'] },
];
// ai: chase | pack | ranged | ambush | armored | venom | thief | charger | burrow | mirror | guardian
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
};
export const QUESTS = [
  { id: 'relic', title: 'RECOVER THE RELIC', goal: 'the Sun Relic (*)', verb: 'take the Sun Relic, then return to Region 1' },
  { id: 'curse', title: 'BREAK THE CURSE', goal: 'the Cursed Shrine (+)', verb: 'reach the shrine with Shrine Salt, then return' },
  { id: 'beast', title: 'DRIVE OUT THE BEAST', goal: 'the Called Beast (B)', verb: 'drive out the Beast (bell/salt help), then return' },
];
export const ENCOUNTER_KINDS = [
  'ordinary foe', 'toll demand', 'ambush', 'pack hunt', 'ranged harassment',
  'hazard duel', 'thief snatch', 'guardian stand', 'panicked animal', 'hermit trade',
];
export const ACHIEVEMENTS = [
  ['first-steps', 'First Steps: reach Region 3'], ['halfway', 'Halfway Up: reach Region 5'],
  ['summit', 'Summit: reach Region 9'], ['quest-done', 'Quest Done: turn for home'],
  ['returned', 'Returned: finish a run alive'], ['bargainer', 'Bargainer: settle 3 encounters'],
  ['light-pack', 'Light Pack: win carrying under 8 weight'], ['no-death', 'Unbroken: win without dropping below 5 HP'],
];
export const CREDITS = 'Credits: original ASCII art & code, no external assets — every glyph drawn by this game.';
