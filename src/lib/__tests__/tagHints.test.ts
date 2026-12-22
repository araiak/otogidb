import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TAG_HINTS } from '../tagHints';

// A tag the pipeline starts emitting without a hint would show up as a bare,
// un-underlined chip. Fail here instead.
describe('TAG_HINTS', () => {
  it('has a hint for every skill and ability tag in the data', () => {
    const raw = JSON.parse(readFileSync(resolve(__dirname, '../../data/cards.json'), 'utf-8'));
    const cards: Array<{ skill?: { tags?: string[] }; abilities?: Array<{ tags?: string[] }> }> =
      Object.values(raw.cards);
    const used = new Set<string>();
    for (const card of cards) {
      card.skill?.tags?.forEach(t => used.add(t));
      card.abilities?.forEach(a => a.tags?.forEach(t => used.add(t)));
    }
    expect([...used].filter(t => !TAG_HINTS[t]).sort()).toEqual([]);
  });
});
