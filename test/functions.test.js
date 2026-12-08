import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';

// Custom functions are plain scripts without exports, so they are loaded the way Apps Script loads them.
const load = (file) => {
  const sandbox = {};
  runInNewContext(readFileSync(`functions/${file}`, 'utf8'), sandbox);
  return sandbox;
};

describe('DOUBLE', () => {
  const { DOUBLE } = load('double.js');

  it('doubles a single value', () => {
    assert.equal(DOUBLE(21), 42);
  });

  it('doubles every cell of a range', () => {
    assert.deepEqual(
      DOUBLE([
        [1, 2],
        [3, 4],
      ]),
      [
        [2, 4],
        [6, 8],
      ]
    );
  });
});

describe('USDTOINR', () => {
  const { USDTOINR } = load('currency.js');

  it('converts dollars to rupees', () => {
    assert.equal(USDTOINR(0), 0);
    assert.equal(USDTOINR(10), 10 * USDTOINR(1));
    assert.ok(USDTOINR(1) > 1);
  });
});
