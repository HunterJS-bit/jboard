import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, makeJobSlug } from './slug';

test('slugify normalizes titles and company names', () => {
  assert.equal(slugify('  Senior Node.js / AWS Engineer! '), 'senior-nodejs-aws-engineer');
  assert.equal(slugify('Forward Deployed Engineer'), 'forward-deployed-engineer');
  assert.equal(slugify('---'), '');
});

test('makeJobSlug includes a random suffix', () => {
  const a = makeJobSlug('Backend Engineer', 'Acme');
  const b = makeJobSlug('Backend Engineer', 'Acme');
  assert.match(a, /^backend-engineer-acme-[a-z0-9]{4,6}$/);
  assert.notEqual(a, b);
});
