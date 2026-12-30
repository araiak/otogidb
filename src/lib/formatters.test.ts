import { describe, it, expect } from 'vitest';
import { formatSkillDescription, getSkillPlaceholderValues, type SkillData } from './formatters';

const skill: SkillData = {
  descId: '1',
  ie: 'ATK<1300,38>',
  de: 'STUN<5>;HIT<15.00%,0.43%>',
  ml: 10,
  slv1: 0,
  slvup: 0,
};

describe('getSkillPlaceholderValues', () => {
  it('returns the values the English render substitutes', () => {
    const vals = getSkillPlaceholderValues(skill, 5);
    expect(Object.keys(vals).length).toBeGreaterThan(0);
    const english = formatSkillDescription('{value}|{probability}|{delay1}', skill, 5);
    for (const [k, v] of Object.entries(vals)) {
      expect(english).toContain(v);
      expect(english).not.toContain(`{${k}}`);
    }
  });

  it('keeps scaling past max level for level boosts', () => {
    // 1300 + 38 * (105 - 1) = 5252; 15 + 0.43 * 104 = 59.72%
    expect(getSkillPlaceholderValues(skill, 5, 105)).toMatchObject({ value: '5,252', probability: '59.72%' });
    expect(getSkillPlaceholderValues(skill, 5)).toEqual(getSkillPlaceholderValues(skill, 5, 90));
  });

  it('returns nothing without skill data', () => {
    expect(getSkillPlaceholderValues(null)).toEqual({});
  });
});
