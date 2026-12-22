import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS, estimate, questionAt } from '../src/data/estimate.js';
import { packageById } from '../src/data/packages.js';

const paths = (answers = []) => (answers.length === STEPS ? [answers] : questionAt(answers).options.flatMap((_, i) => paths([...answers, i])));

test('every set of answers gives a published package, or says the price depends on the project', () => {
  for (const answers of paths()) {
    const r = estimate(answers);
    assert.ok(r.platform && r.label && r.delivery && r.needs.every(Boolean), answers.join());
    if (r.pack) assert.equal(packageById(r.pack.id), r.pack);
    else assert.ok(r.kind === 'stores' && !r.ids.includes('wordpress'), answers.join());
    if (r.priced) assert.ok(estimate(r.priced).pack, answers.join());
  }
});

test('the larger need decides the package', () => {
  const id = (...answers) => estimate(answers).pack?.id;
  assert.equal(id(0, 0, 0), 'wc-5000');
  assert.equal(id(0, 0, 1), 'wc-7000');
  assert.equal(id(1, 0, 2), 'wp-10000');
  assert.equal(id(1, 2, 0), 'wp-10000');
  assert.equal(id(4, 3, 0), 'lms-15000');
  assert.equal(estimate([4, 3, 0]).beyond, 'الكورسات');
  assert.equal(id(0, 2, 0), undefined);
  assert.deepEqual(estimate([0, 2, 0]).ids, ['salla', 'zid']);
  assert.equal(estimate([0, 0]), null);
});
