import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Job, User, account, bid, call, postJob, reachDeadline, start, stop } from './helpers.js';
import { ensureDemoJobs } from '../src/jobRefresh.js';

before(start);
after(stop);

test('a public profile never contains an email, phone number or password', async () => {
  const provider = await account('seller');
  await User.updateOne({ _id: provider.id }, { phone: '0200000000' });
  const { status, data } = await call('GET', `/auth/users/${provider.id}`);
  assert.equal(status, 200);
  assert.ok(!JSON.stringify(data).includes(provider.email));
  assert.ok(!JSON.stringify(data).includes('0200000000'));
  assert.equal(data.user.password, undefined);
});

test('a new provider has no invented scores or badges', async () => {
  const provider = await account('seller');
  const { data } = await call('GET', `/auth/users/${provider.id}`);
  assert.ok(Object.values(data.provider_profile.reliability).every((v) => v === null));
  assert.ok(Object.values(data.provider_profile.verification).every((v) => v === false));
});

test('a wrong password and a missing login are refused', async () => {
  const client = await account('buyer');
  const wrong = await call('POST', '/auth/login', { body: { email: client.email, password: 'nope-nope' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.data.token, undefined);
  assert.equal((await call('GET', '/bids/my-bids')).status, 401);
});

test('a job goes from bids to a finished, simulated payment in order', async () => {
  const client = await account('buyer');
  const provider = await account('seller');
  const job = await postJob(client);
  const offer = (await bid(provider, job._id)).data;
  await reachDeadline(job._id);

  const as = (who, method, path, body) => call(method, `/jobs/${job._id}${path}`, { token: who.token, body });
  assert.equal((await as(client, 'POST', '/close', { bid_id: offer._id })).status, 200);
  assert.equal((await as(client, 'POST', '/escrow/deposit')).status, 400, 'payment before the contract');
  await as(client, 'POST', '/contract/confirm');
  await as(provider, 'POST', '/contract/confirm');
  assert.equal((await as(provider, 'POST', '/escrow/deposit')).status, 403, 'only the client pays');
  assert.equal((await as(client, 'POST', '/escrow/deposit')).status, 200);
  assert.equal((await as(provider, 'POST', '/work/start')).status, 200);
  const sent = await as(provider, 'POST', '/work/submit', { deliverable_note: 'Valve replaced and tested overnight.' });
  assert.equal(sent.status, 200, JSON.stringify(sent.data));
  assert.equal((await as(client, 'POST', '/review/approve')).status, 200);
  assert.equal((await Job.findById(job._id)).status, 'completed');
  assert.equal((await User.findById(provider.id)).total_jobs_completed, 1);
});

test('the demo client always has open jobs and one with bids to compare', async () => {
  await User.create({ email: 'demo.buyer@brafom.gh', password: 'Demo1234', name: 'Demo Client', roles: ['buyer'] });
  for (let i = 0; i < 6; i += 1) await account('seller');
  await ensureDemoJobs();
  await ensureDemoJobs();
  const demo = await User.findOne({ email: 'demo.buyer@brafom.gh' });
  const jobs = await Job.find({ owner_id: demo._id });
  assert.equal(jobs.filter((j) => j.status === 'open').length, 2);
  const waiting = jobs.filter((j) => j.status === 'closed');
  assert.equal(waiting.length, 1);
  assert.ok(waiting[0].bids_count >= 4);
});
