import { describe, expect, it } from 'vitest';
import { parseReps } from './parseReps';

describe('parseReps', () => {
  it('keeps 0 as a real value', () => {
    expect(parseReps('0')).toBe(0);
  });

  it('parses whole numbers and ignores surrounding spaces', () => {
    expect(parseReps('12')).toBe(12);
    expect(parseReps(' 8 ')).toBe(8);
  });

  it('returns null for empty or invalid input', () => {
    for (const input of ['', '   ', 'abc', '-3', '8,5']) {
      expect(parseReps(input)).toBeNull();
    }
  });
});
