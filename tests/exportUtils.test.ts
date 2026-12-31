import { describe, expect, it } from 'vitest';
import { escapeCsvCell, toCsv } from '../src/utils/exportUtils';

describe('exportUtils', () => {
  it('quotes cells containing commas, quotes, or newlines', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });

  it('neutralizes CSV formula injection while preserving plain numbers', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('  =SUM(A1:A2)')).toBe("'  =SUM(A1:A2)");
    expect(escapeCsvCell(' +CMD()')).toBe("' +CMD()");
    expect(escapeCsvCell('+CMD()')).toBe("'+CMD()");
    expect(escapeCsvCell('@foo')).toBe("'@foo");
    expect(escapeCsvCell('-42')).toBe('-42');
    expect(escapeCsvCell(-1e-5)).toBe('-0.00001');
    expect(escapeCsvCell('-3.14')).toBe('-3.14');
    expect(escapeCsvCell('-dangerous()')).toBe("'-dangerous()");
  });

  it('handles null, undefined, and empty row sets', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
    expect(toCsv([])).toBe('');
  });

  it('serializes rows with explicit column ordering', () => {
    const csv = toCsv(
      [{ b: 'two', a: 'one' }],
      ['a', 'b'],
    );
    expect(csv).toBe('a,b\none,two');
  });
});
