import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORY_TEMPLATES } from '../src/jobRefresh.js';
import { sampleIntakeDetails } from '../src/sampleJobDetails.js';

const FIELDS = {
  'Home Repairs': ['location', 'issue_type', 'access_window'],
  Tutoring: ['location', 'subject', 'level', 'sessions_per_week'],
  Photography: ['location', 'shoot_type', 'event_date', 'deliverables'],
  Cleaning: ['location', 'property_size', 'frequency', 'supplies_provided'],
  Delivery: ['pickup_location', 'dropoff_location', 'load_type'],
  'Design & Print': ['location', 'asset_type', 'quantity', 'print_deadline'],
  Catering: ['guest_count', 'event_type', 'location'],
  'IT & Tech Support': ['service_type', 'location', 'timeline'],
};

test('every sample job has complete details for its category', () => {
  for (const [category, templates] of Object.entries(CATEGORY_TEMPLATES)) {
    for (const { title } of templates) {
      const details = sampleIntakeDetails(title, new Date());
      assert.deepEqual(Object.keys(details).sort(), [...FIELDS[category]].sort(), title);
    }
  }
});

test('a sample delivery uses the places in its description', () => {
  for (const { title, description } of CATEGORY_TEMPLATES.Delivery) {
    const { pickup_location, dropoff_location } = sampleIntakeDetails(title);
    assert.ok(description.includes(pickup_location), title);
    assert.ok(description.includes(dropoff_location), title);
  }
});

test('a sample shoot takes place after bidding closes', () => {
  const [{ title }] = CATEGORY_TEMPLATES.Photography;
  assert.equal(sampleIntakeDetails(title, '2027-01-05T00:00:00Z').event_date, '2027-01-15');
});
