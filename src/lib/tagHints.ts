// Hover text for skill/ability tags. Target hints follow the raw `ts` field in
// scripts/lib/tag_extractor.py: `self_ime` = this card alone (Self),
// `self;...` = the allied side (Team on abilities), `enemy;...` /
// `current_target` = enemies. Single/Multi/AoE are counts on either side.
// Status hints are from play captures; Freeze/Sleep/Petrify are unverified.
// ponytail: one map for skills and abilities, so each hint must hold for both.
export const TAG_HINTS: Record<string, string> = {
  // Target
  Self: 'Only this card. On abilities it can also be a battle-wide bonus it provides (EXP, drops, Soulstones, time limit)',
  Single: 'Affects 1 unit: the current target, or one ally or enemy picked by a stat',
  Multi: 'Affects 2–4 units (allies or enemies), often picked by stat or role',
  AoE: 'Affects 5+ units: a whole side, a row or an area',
  Team: 'Targets allies: the whole team, or ones picked by attribute, role, stat or specific cards',

  // Damage modifiers. DMG Amp and DMG Reduction are one stat (SHIELD) with
  // opposite signs, summed additively before it multiplies damage taken.
  'DMG Boost': 'Raises DMG dealt',
  'DMG Amp': 'Target takes more DMG (a drawback when on self). Opposite of DMG Reduction: both add into the same multiplier, so they cancel out',
  'DMG Reduction': 'Takes less DMG. Opposite of DMG Amp: both add into the same multiplier, so they cancel out',
  'DMG Down': 'Enemies deal less DMG (skill name for Enemy DMG Down)',
  'Enemy DMG Down': 'Enemies deal less DMG (ability name for DMG Down)',
  'Speed Up': 'Attacks faster (skill name for ATK Speed)',
  'ATK Speed': 'Attacks faster (ability name for Speed Up)',

  // Ability conditions and specials
  Conditional: 'Only active below an HP threshold',
  Leader: 'Only when this card is team leader',
  'Level Boost': "Raises this card's level in battle",
  'Time Limit': 'Extends battle time',

  // Status effects
  Stun: 'Stops all actions; skill cost stops dropping',
  Silence: 'Blocks skill casting; auto-attacks continue',
  Paralysis: 'Blocks auto-attacks; skills still cast',
};
