import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isHiddenAsZero, isPairMarked, isZeroValuePair, pairEntryIds, pruneMarks, toggleMarks } from './pairFilters.ts';
import type { DataEntry, MatchedPair } from './matcher.ts';

const entry = (id: string, contribution: number): DataEntry => ({ id, name: id, contribution });
const pair = (a?: DataEntry, b?: DataEntry) => ({ id: 'p', row1Record: a, row2Record: b }) as MatchedPair;

describe('isZeroValuePair', () => {
  it('is true when every value present is zero', () => {
    assert.equal(isZeroValuePair(pair(entry('a', 0), entry('b', 0))), true);
    assert.equal(isZeroValuePair(pair(entry('a', 0))), true);
    assert.equal(isZeroValuePair(pair(undefined, entry('b', 0))), true);
  });

  it('is false when any value is not zero', () => {
    assert.equal(isZeroValuePair(pair(entry('a', 0), entry('b', 5))), false);
    assert.equal(isZeroValuePair(pair(entry('a', -3))), false);
  });

  it('treats a missing number as zero', () => {
    assert.equal(isZeroValuePair(pair(entry('a', NaN))), true);
  });
});

describe('marks', () => {
  it('finds a marked row through either of its entries', () => {
    const row = pair(entry('a', 1), entry('b', 2));
    assert.deepEqual(pairEntryIds(row), ['a', 'b']);
    assert.equal(isPairMarked(row, new Set(['b'])), true);
    assert.equal(isPairMarked(row, new Set(['x'])), false);
  });

  it('marks, then unmarks the whole row', () => {
    const marked = toggleMarks([], ['a', 'b']);
    assert.deepEqual(marked, ['a', 'b']);
    assert.deepEqual(toggleMarks(marked, ['a', 'b']), []);
  });

  it('unmarks both entries when only one of them was marked', () => {
    assert.deepEqual(toggleMarks(['a'], ['a', 'b']), []);
  });

  it('drops marks of entries that were deleted', () => {
    assert.deepEqual(pruneMarks(['a', 'gone'], [entry('a', 1)], []), ['a']);
  });
});

describe('No marks filter', () => {
  it('is the exact opposite of isPairMarked', () => {
    const marked = new Set(['a']);
    assert.equal(isPairMarked(pair(entry('a', 1)), marked), true);
    assert.equal(isPairMarked(pair(entry('b', 1)), marked), false);
    assert.equal(isPairMarked(pair(entry('b', 1), entry('a', 1)), marked), true);
  });
});

describe('hiding zero entries', () => {
  const zero = pair(entry('z', 0));
  const real = pair(entry('r', 5));

  it('hides zeros in every view except the zero view', () => {
    for (const filter of ['ALL', 'DATASET_A_ONLY', 'DATASET_B_ONLY', 'MARKED', 'UNMARKED', 'VALUES_CHANGED']) {
      assert.equal(isHiddenAsZero(zero, filter, true), true, filter);
    }
    assert.equal(isHiddenAsZero(zero, 'ZERO', true), false);
  });

  it('never hides real values, or anything when the switch is off', () => {
    assert.equal(isHiddenAsZero(real, 'ALL', true), false);
    assert.equal(isHiddenAsZero(zero, 'ALL', false), false);
  });
});
