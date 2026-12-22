import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeSource } from '../src/lib/source.js';

const HOST = 'www.cart-makers.com';

test('campaign tags win over click ids and the referrer', () => {
  assert.equal(describeSource('?utm_source=facebook&utm_medium=paid&utm_campaign=store_01&fbclid=x', 'https://l.facebook.com/', HOST), 'facebook / paid / store_01');
});

test('an untagged Facebook or Instagram link is not called an ad', () => {
  assert.equal(describeSource('?fbclid=x', '', HOST), 'لينك أو إعلان على فيسبوك أو إنستجرام');
});

test('another site is named by its host only, never its full address', () => {
  assert.equal(describeSource('', 'https://www.google.com/search?q=private', HOST), 'google.com');
});

test('our own pages, direct visits and broken referrers give nothing', () => {
  assert.equal(describeSource('', 'https://cart-makers.com/packages', HOST), '');
  assert.equal(describeSource('', '', HOST), '');
  assert.equal(describeSource('', 'not a url', HOST), '');
});
