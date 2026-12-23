import { describe, expect, it } from 'vitest';

import { drawWord } from '../src/logo/letters.ts';
import { speaks } from '../src/logo/speaks.ts';

describe(drawWord, () => {
  it('places each letter after the one before', () => {
    const drawn = drawWord('PARLA');
    const starts = drawn?.letters.map(({ x: start }) => start) ?? [];
    expect(starts).toHaveLength(5);
    expect(starts[0]).toBe(0);
    expect(starts).toStrictEqual(starts.toSorted((left, right) => left - right));
    expect(drawn?.width).toBeGreaterThan(starts.at(-1) ?? 0);
  });

  it('draws a Greek or Cyrillic capital as the Latin one it looks like', () => {
    expect(drawWord('\u0391')).toStrictEqual(drawWord('A'));
    expect(drawWord('\u0420')).toStrictEqual(drawWord('P'));
  });

  it('draws nothing for a letter it has no line for', () => {
    expect(drawWord('PARLA说')).toBeUndefined();
  });

  // The logo writes the others in a font.
  it.each(speaks.filter(([lang]) => !['ja', 'zh', 'ko', 'ar'].includes(lang)))(
    'draws %s, "%s", as the logo shouts it',
    (lang, text) => {
      expect(drawWord(text.toLocaleUpperCase(lang))).toBeDefined();
    },
  );
});
