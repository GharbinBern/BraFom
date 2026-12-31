import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORY_TEMPLATES } from '../src/jobRefresh.js';
import { sampleBidProposal } from '../src/sampleBids.js';

// The seed script is read as text, because importing it would wipe a database.
const seed = readFileSync(new URL('../src/seed.js', import.meta.url), 'utf8');
const seedJobs = [...seed.matchAll(/title: '(.+)',\s+description: '(.+)',/g)].map(([, title, description]) => ({ title, description }));
const jobs = [...Object.values(CATEGORY_TEMPLATES).flat(), ...seedJobs];

const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, 10: 10 };
const LIMIT = /(?:within|in) (one|two|three|four|five|seven|eight|10) (?:working |business )?(day|week)s?\b/g;
const daysAllowed = (text) =>
  Math.min(Infinity, ...[...text.matchAll(LIMIT)].map(([, n, unit]) => NUMBERS[n] * (unit === 'week' ? 7 : 1)));

test('both generators have a bid plan for every sample job', () => {
  assert.equal(seedJobs.length, 96);
  for (const { title } of jobs) {
    const bid = sampleBidProposal(title);
    assert.ok(bid?.timeline_days >= 1, title);
    assert.ok(bid.category_detail && bid.milestone_plan && bid.supervision_plan, title);
  }
});

test('a sample bid never needs more days than the job allows', () => {
  assert.equal(daysAllowed('Work must be completed within two working days.'), 2);
  let checked = 0;
  for (const { title, description } of jobs) {
    const allowed = daysAllowed(description);
    if (allowed === Infinity) continue;
    checked += 1;
    for (let i = 0; i < 50; i += 1) assert.ok(sampleBidProposal(title).timeline_days <= allowed, `${title} allows ${allowed}`);
  }
  assert.ok(checked > 20, `only ${checked} jobs state a limit`);
});

test('the plan fits the trade', () => {
  const plan = (title) => Object.values(sampleBidProposal(title)).join(' ');
  for (let i = 0; i < 50; i += 1) {
    assert.match(plan('Repair leaking polytank and replace float valve'), /valve/i);
    assert.doesNotMatch(plan('Repair leaking polytank and replace float valve'), /draft|revision/i);
  }
  assert.equal(sampleBidProposal('A job that a client wrote'), undefined);
});
