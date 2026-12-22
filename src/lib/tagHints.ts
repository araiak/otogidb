// Hover text for every skill/ability tag scripts/lib/tag_extractor.py emits.
// Target hints follow the raw `ts` field: `self_ime` = this card alone (Self),
// `self;...` = the allied side (Team), `enemy;...` / `current_target` = enemies.
// Single/Multi/AoE are counts on either side.
// Sources: Stun/Silence/Paralysis and DoT from play captures; DEF flat and the
// SHIELD caps from captures (docs/battle/ASSUMPTIONS.md V21, CAPS.md);
// Freeze/Sleep/Petrify from game config only (docs/battle/BUFFS.md), not seen
// in play, so no numbers and no Petrify DMG claim until confirmed.
// ponytail: one map for skills and abilities, so each hint must hold for both.
export const TAG_HINTS: Record<string, string> = {
  // What a skill does
  DMG: 'Deals DMG.',
  Heal: 'Restores HP, at once or over time.',
  Cleanse: 'Removes debuffs from allies.',
  Dispel: 'Removes buffs from enemies.',

  // Target
  Self: 'Affects only this card. Also used for battle-wide bonuses (EXP, drops, Soulstones, time limit).',
  Single: 'Affects 1 card: the current target, or one ally or enemy picked by a stat.',
  Multi: 'Affects up to 2–4 cards (allies or enemies), often picked by a stat or role.',
  AoE: 'Affects up to 5 cards: a whole side, a row or an area.',
  Team: 'Affects allies: the whole team, or ones picked by attribute, role, stat or specific cards.',

  // Who an ability applies to (attribute / role filters)
  Divina: 'Only affects Divina cards.',
  Anima: 'Only affects Anima cards.',
  Phantasma: 'Only affects Phantasma cards.',
  Melee: 'Only affects Melee cards.',
  Ranged: 'Only affects Ranged cards.',
  Healer: 'Only affects Healer cards.',

  // When an ability fires
  'Wave Start': 'Fires at the start of each wave.',
  'Final Wave': 'Fires at the start of the final wave.',
  Leader: 'Only active when this card is team leader.',
  'On Skill': 'Fires when this card uses its skill.',
  'On Attack': "Fires on this card's auto-attacks.",
  Conditional: "Only active while this card's HP is in a set range (e.g. 1/2 or less).",

  // Offence
  'DMG Boost': 'Raises DMG dealt.',
  'Skill DMG': 'Raises skill DMG.',
  'Crit Rate': 'Raises the chance to crit.',
  'Crit DMG': 'Raises crit DMG.',
  'Speed Up': 'Raises speed: attacks and animations both run faster.',

  // DMG Amp and DMG Reduction are one stat (SHIELD) with opposite signs,
  // summed additively before it multiplies damage taken.
  'DMG Amp': 'Target takes more DMG (a drawback when on this card). Stacks additively with DMG Reduction. Caps at +75% in some content.',
  'DMG Reduction': 'Takes less DMG. Stacks additively with DMG Amp. Caps at 85%.',

  // Defence and sustain
  'Max HP': 'Raises max HP.',
  'DEF Up': 'Raises DEF, a flat amount taken off each hit.',
  Lifesteal: 'Heals for a share of DMG dealt.',
  Counter: 'Reflects a share of DMG taken back at the attacker.',
  Immunity: 'Immune to a status effect, which is tagged too.',

  // Debuffs on enemies
  'DMG Down': 'Enemies deal less DMG.',
  'DEF Down': 'Lowers enemy DEF, the flat amount taken off each hit.',
  'Speed Down': 'Lowers enemy speed: attacks and animations both run slower.',

  // Status effects
  Stun: 'Stops all actions and pauses skill cost reduction.',
  Silence: 'Blocks skill use; auto-attacks continue.',
  Paralysis: 'Auto-attacks may fail; skills still work and skill cost keeps going down.',
  Freeze: "Can't act; each hit taken has a chance to break the freeze.",
  Sleep: "Can't act; each hit taken has a chance to wake the card.",
  Petrify: "Can't act until it wears off.",
  Poison: 'DMG over time.',
  Burn: 'DMG over time.',

  // Out-of-battle and battle-wide bonuses
  'Level Boost': "Raises this card's level in battle.",
  'Time Limit': 'Extends the battle time limit.',
  'EXP Boost': 'More EXP from battles.',
  'Drop Rate': 'Better item drop rate from battles.',
  'Soulstone Boost': 'More Soulstones from battles.',
};
