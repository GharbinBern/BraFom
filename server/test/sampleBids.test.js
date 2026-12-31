import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORY_TEMPLATES } from '../src/jobRefresh.js';
import { MOST_SAMPLE_BIDS, isSampleJob, sampleBidAmount, sampleBidProposals, sampleTopPrice } from '../src/sampleBids.js';

// The seed script is read as text, because importing it would wipe a database.
const seed = readFileSync(new URL('../src/seed.js', import.meta.url), 'utf8');
const seedJobs = [...seed.matchAll(/title: '(.+)',\s+description: '(.+)',\s+budgetRange: \[(\d+), (\d+)\]/g)]
  .map(([, title, description, low, high]) => ({ title, description, budgetRange: [Number(low), Number(high)] }));
const jobs = [...Object.values(CATEGORY_TEMPLATES).flat(), ...seedJobs];

const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, 10: 10 };
const LIMIT = /(?:within|in) (one|two|three|four|five|seven|eight|10) (?:working |business )?(day|week)s?\b/g;
const daysAllowed = (text) =>
  Math.min(Infinity, ...[...text.matchAll(LIMIT)].map(([, n, unit]) => NUMBERS[n] * (unit === 'week' ? 7 : 1)));

test('every bid on a sample job has a different plan and different steps', () => {
  assert.equal(seedJobs.length, 96);
  for (const { title } of jobs) {
    const bids = sampleBidProposals(title, MOST_SAMPLE_BIDS);
    assert.equal(new Set(bids.map((bid) => bid.category_detail)).size, MOST_SAMPLE_BIDS, title);
    assert.equal(new Set(bids.map((bid) => bid.milestone_plan)).size, MOST_SAMPLE_BIDS, title);
    assert.ok(bids.every((bid) => bid.timeline_days >= 1 && bid.supervision_plan), title);
  }
});

test('top prices are round, and every sample bid is below them', () => {
  for (const { title, budgetRange } of jobs) {
    for (let i = 0; i < 50; i += 1) {
      const price = sampleTopPrice(budgetRange);
      assert.equal(price % (price < 1000 ? 50 : 100), 0, `${title} at ${price}`);
      assert.ok(price >= budgetRange[0] && price <= budgetRange[1], `${title} at ${price}`);
      const bid = sampleBidAmount(price);
      assert.ok(bid >= 50 && bid < price, `${title}, bid ${bid} on ${price}`);
    }
  }
});

test('a sample bid never needs more days than the job allows', () => {
  assert.equal(daysAllowed('Work must be completed within two working days.'), 2);
  let checked = 0;
  for (const { title, description } of jobs) {
    const allowed = daysAllowed(description);
    if (allowed === Infinity) continue;
    checked += 1;
    for (let i = 0; i < 20; i += 1) {
      assert.ok(sampleBidProposals(title, MOST_SAMPLE_BIDS).every((bid) => bid.timeline_days <= allowed), `${title} allows ${allowed}`);
    }
  }
  assert.ok(checked > 20, `only ${checked} jobs state a limit`);
});

test('the plan fits the trade', () => {
  for (const bid of sampleBidProposals('Repair leaking polytank and replace float valve', MOST_SAMPLE_BIDS)) {
    const text = `${bid.category_detail} ${bid.milestone_plan}`;
    assert.match(text, /valve|crack|tank/i);
    assert.doesNotMatch(text, /draft|revision/i);
  }
  assert.equal(isSampleJob('A job that a client wrote'), false);
});
