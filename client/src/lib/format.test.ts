import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSalary, formatDate, labelize } from './format';

test('formatSalary handles ranges and empty values', () => {
  assert.equal(formatSalary({ salaryMin: null, salaryMax: null, currency: 'USD', rateUnit: 'year' }), 'Competitive');
  assert.equal(formatSalary({ salaryMin: 100000, salaryMax: 140000, currency: 'USD', rateUnit: 'year' }), '$100,000 - $140,000 / year');
  assert.equal(formatSalary({ salaryMin: 100, salaryMax: null, currency: 'EUR', rateUnit: 'hour' }), 'From €100 / hour');
});

test('labelize converts snake_case to Title Case', () => {
  assert.equal(labelize('node_backend'), 'Node Backend');
  assert.equal(labelize('global_async'), 'Global Async');
});

test('formatDate handles missing dates', () => {
  assert.equal(formatDate(null), '—');
  assert.equal(formatDate('2026-01-15T00:00:00.000Z'), 'January 15, 2026');
});
