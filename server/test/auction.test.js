import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Bid, Job, account, bid, call, postJob, reachDeadline, start, stop } from './helpers.js';

let client;
let ama;
let kofi;

before(async () => {
  await start();
  client = await account('buyer');
  ama = await account('seller');
  kofi = await account('seller');
});
after(stop);

test('while bidding is open, the client sees the number of bids but not the bids', async () => {
  const job = await postJob(client);
  assert.equal((await bid(ama, job._id, 815)).status, 201);

  const page = await call('GET', `/jobs/${job._id}`, { token: client.token });
  assert.equal(page.data.bids_count, 1);
  assert.equal(page.data.bids_sealed, true);
  assert.deepEqual(page.data.bids, []);

  const list = await call('GET', `/bids/job/${job._id}`, { token: client.token });
  assert.deepEqual(list.data, []);
});

test('a provider sees only their own bid, before and after closing', async () => {
  const job = await postJob(client);
  await bid(ama, job._id, 815);
  await bid(kofi, job._id, 790);

  const amounts = async () => {
    const page = await call('GET', `/jobs/${job._id}`, { token: ama.token });
    return page.data.bids.map((b) => b.amount);
  };
  assert.deepEqual(await amounts(), [815]);
  await reachDeadline(job._id);
  assert.deepEqual(await amounts(), [815]);

  const visitor = await call('GET', `/jobs/${job._id}`);
  assert.deepEqual(visitor.data.bids, []);
});

test('after closing, the client sees every bid', async () => {
  const job = await postJob(client);
  await bid(ama, job._id, 815);
  await bid(kofi, job._id, 790);
  await reachDeadline(job._id);

  const page = await call('GET', `/jobs/${job._id}`, { token: client.token });
  assert.deepEqual(page.data.bids.map((b) => b.amount), [790, 815]);
});

test('a bid after the closing time is refused, even if the job is still marked open', async () => {
  const job = await postJob(client);
  await reachDeadline(job._id);
  assert.equal((await Job.findById(job._id)).status, 'open');

  assert.equal((await bid(ama, job._id)).status, 400);
  assert.equal(await Bid.countDocuments({ job_id: job._id }), 0);
});

test('a client cannot choose a provider before closing', async () => {
  const job = await postJob(client);
  const { data } = await bid(ama, job._id);
  const early = await call('POST', `/jobs/${job._id}/close`, { token: client.token, body: { bid_id: data._id } });
  assert.equal(early.status, 400);
  assert.equal((await Job.findById(job._id)).winning_bid_id, null);
});

test('two choices at the same moment pick one provider', async () => {
  const job = await postJob(client);
  const first = (await bid(ama, job._id, 815)).data;
  const second = (await bid(kofi, job._id, 790)).data;
  await reachDeadline(job._id);

  const results = await Promise.all([first, second].map((b) =>
    call('POST', `/jobs/${job._id}/close`, { token: client.token, body: { bid_id: b._id } })));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  assert.equal(await Bid.countDocuments({ job_id: job._id, status: 'accepted' }), 1);
  const saved = await Job.findById(job._id);
  const winner = await Bid.findOne({ job_id: job._id, status: 'accepted' });
  assert.equal(String(saved.winning_bid_id), String(winner._id));
});

test('the same provider sending a bid several times at once is counted once', async () => {
  const job = await postJob(client);
  const results = await Promise.all([1, 2, 3, 4].map(() => bid(ama, job._id)));
  assert.equal(results.filter((r) => r.status === 201).length, 1);
  assert.equal(await Bid.countDocuments({ job_id: job._id }), 1);
  assert.equal((await Job.findById(job._id)).bids_count, 1);
});

test('bids above the top price, below the minimum, or from a client account are refused', async () => {
  const job = await postJob(client);
  assert.equal((await bid(ama, job._id, 951)).status, 400);
  assert.equal((await bid(ama, job._id, 10)).status, 400);
  assert.equal((await bid(ama, job._id, -5)).status, 400);
  const otherClient = await account('buyer');
  assert.equal((await bid(otherClient, job._id)).status, 403);
  assert.equal((await Job.findById(job._id)).bids_count, 0);
});

test('the closing date cannot change once there are bids', async () => {
  const job = await postJob(client);
  const later = new Date(Date.now() + 9 * 86400000).toISOString();
  const move = () => call('PUT', `/jobs/${job._id}`, { token: client.token, body: { deadline: later } });
  const moved = await move();
  assert.equal(moved.status, 200);
  assert.equal(moved.data.sealed_until, later);
  await bid(ama, job._id);
  assert.equal((await move()).status, 400);
});

test('catering and IT jobs can receive bids', async () => {
  const catering = await postJob(client, {
    category: 'Catering',
    intake_details: { guest_count: '60', event_type: 'Naming ceremony', location: 'Roman Ridge' },
  });
  assert.equal((await bid(ama, catering._id)).status, 201);
  const it = await postJob(client, {
    category: 'IT & Tech Support',
    intake_details: { service_type: 'Network setup', location: 'Takoradi', timeline: '1 week' },
  });
  assert.equal((await bid(ama, it._id)).status, 201);
});

test('withdrawing twice lowers the count once', async () => {
  const job = await postJob(client);
  const { data } = await bid(ama, job._id);
  const withdraw = () => call('POST', `/bids/${data._id}/withdraw`, { token: ama.token });
  const results = await Promise.all([withdraw(), withdraw()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  assert.equal((await Job.findById(job._id)).bids_count, 0);
});
