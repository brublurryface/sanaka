import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyCapacityLimits } from './runtime.mjs';

const expected = { cpuMax: '50000 100000', memoryMax: '536870912', swapMax: '0' };

test('accepts the constrained profile measured inside the server', () => {
  verifyCapacityLimits(expected);
});

for (const key of Object.keys(expected)) {
  test('rejects missing or unenforced ' + key, () => {
    for (const value of [undefined, 'unavailable', 'max', '1']) {
      assert.throws(
        () => verifyCapacityLimits({ ...expected, [key]: value }),
        assert.AssertionError,
      );
    }
  });
}
