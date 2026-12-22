// Hover text for skill/ability tags. Target thresholds mirror
// scripts/lib/tag_extractor.py (skill ts/tn, ability count<N>). Status hints
// are from play captures; Freeze/Sleep/Petrify are unverified, so no hint.
// ponytail: native title tooltips; swap for a floating popup if touch users need them.
export const TAG_HINTS: Record<string, string> = {
  // Target
  Self: 'Targets this card (some effects then cover the team)',
  Single: 'Hits 1 target',
  Multi: 'Hits 2–4 targets',
  AoE: 'Hits 5+ targets, a whole row, or an area',
  Team: 'Buffs allies filtered by attribute, role or top stat',

  // Damage modifiers (skill and ability tags name the same effects differently)
  'DMG Boost': 'Raises DMG dealt',
  'DMG Up': 'Targets take more DMG (same as DMG Amp)',
  'DMG Amp': 'Target takes more DMG (a drawback when on self)',
  'DMG Down': 'Enemies deal less DMG (same as Enemy DMG Down)',
  'Enemy DMG Down': 'Enemies deal less DMG',
  'DMG Reduction': 'Takes less DMG',
  'Speed Up': 'Attacks faster (same as ATK Speed)',
  Debuff: 'Applies any harmful effect to enemies',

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
