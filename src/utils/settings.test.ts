import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MAX_DATASET_NAME, parseSettings } from './settings.ts';

describe('dataset names', () => {
  it('keeps custom names, trimmed and shortened', () => {
    const settings = parseSettings({ nameA: '  Before  ', nameB: 'x'.repeat(60) });
    assert.equal(settings.nameA, 'Before');
    assert.equal(settings.nameB.length, MAX_DATASET_NAME);
  });

  it('falls back to the defaults when a name is empty or not text', () => {
    const settings = parseSettings({ nameA: '   ', nameB: 5 });
    assert.equal(settings.nameA, 'Dataset A');
    assert.equal(settings.nameB, 'Dataset B');
  });
});
