// Hover text for every skill/ability tag scripts/lib/tag_extractor.py emits.
// Target hints follow the raw `ts` field: `self_ime` = this card alone (Self),
// `self;...` = the allied side (Team), `enemy;...` / `current_target` = enemies.
// Single/Multi/AoE are counts on either side.
// Sources: Stun/Silence/Paralysis and DoT from play captures; DEF flat and the
// SHIELD caps from captures (docs/battle/ASSUMPTIONS.md V21, CAPS.md);
// Freeze/Sleep/Petrify from game config only (docs/battle/BUFFS.md), not seen
// in play, so no numbers.
// ponytail: one map for skills and abilities, so each hint must hold for both.
export const TAG_HINTS: Record<string, string> = {
  // What a skill does
  DMG: 'Deals damage',
  Heal: 'Restores HP, at once or over time',
  Cleanse: 'Removes debuffs from allies',
  Dispel: 'Removes buffs from enemies',

  // Target
  Self: 'Only this card. On abilities it can also be a battle-wide bonus it provides (EXP, drops, Soulstones, time limit)',
  Single: 'Affects 1 unit: the current target, or one ally or enemy picked by a stat',
  Multi: 'Affects 2–4 units (allies or enemies), often picked by stat or role',
  AoE: 'Affects 5+ units: a whole side, a row or an area',
  Team: 'Targets allies: the whole team, or ones picked by attribute, role, stat or specific cards',

  // Who an ability applies to (attribute / role filters)
  Divina: 'Only affects Divina units',
  Anima: 'Only affects Anima units',
  Phantasma: 'Only affects Phantasma units',
  Neutral: 'Only affects Neutral units',
  Melee: 'Only affects Melee units',
  Ranged: 'Only affects Ranged units',
  Healer: 'Only affects Healer units',
  Assist: 'Only affects Assist units',

  // When an ability fires
  'Wave Start': 'Fires at the start of each wave',
  'Final Wave': 'Fires at the start of the final wave',
  Leader: 'Only when this card is team leader',
  'On Skill': "Fires when this card's skill attacks",
  'On Attack': "Fires on this card's auto-attacks",
  Conditional: 'Only active while HP is in a set range, e.g. 1/2 or less',

  // Offence
  'DMG Boost': 'Raises DMG dealt',
  'Skill DMG': 'Raises skill DMG',
  'Crit Rate': 'Raises the chance to crit',
  'Crit DMG': 'Raises crit DMG (applies to auto-attacks as well as skills)',
  'Speed Up': 'Raises speed: attacks and animations both run faster. Opposite of Speed Down',

  // DMG Amp and DMG Reduction are one stat (SHIELD) with opposite signs,
  // summed additively before it multiplies damage taken.
  'DMG Amp': 'Target takes more DMG (a drawback when on self). Opposite of DMG Reduction: both add into the same multiplier, so they cancel out. Caps at +75%',
  'DMG Reduction': 'Takes less DMG. Opposite of DMG Amp: both add into the same multiplier, so they cancel out. Caps at 85%',

  // Defence and sustain
  'Max HP': 'Raises max HP',
  'DEF Up': 'Raises DEF, a flat amount subtracted from each hit taken',
  Lifesteal: 'Heals for a share of DMG dealt',
  Counter: 'Reflects a share of DMG taken back at the attacker',
  Immunity: 'Immune to a status effect (the status is tagged too, e.g. Poison)',

  // Debuffs on enemies
  'DMG Down': 'Enemies deal less DMG',
  'DEF Down': 'Lowers DEF, the flat amount subtracted from each hit taken',
  'Speed Down': 'Lowers speed: attacks and animations both run slower. Opposite of Speed Up',

  // Status effects
  Stun: 'Stops all actions; skill cost stops dropping',
  Silence: 'Blocks skill casting; auto-attacks continue',
  Paralysis: 'Auto-attacks can fizzle; skills still cast and skill cost keeps dropping',
  Freeze: "Can't act; each hit taken has a chance to break it",
  Sleep: "Can't act; each hit taken has a chance to wake it",
  Petrify: "Can't act and takes less DMG until it wears off",
  Poison: 'Damage over time. With Immunity, it means immune to Poison instead',
  Burn: 'Damage over time',

  // Out-of-battle and battle-wide bonuses
  'Level Boost': "Raises this card's level in battle",
  'Time Limit': 'Extends the battle time limit',
  'EXP Boost': 'More EXP from battles',
  'Drop Rate': 'Better item drop rate from battles',
  'Soulstone Boost': 'More Soulstones from battles',
};
