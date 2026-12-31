import assert from 'node:assert/strict';
import mongoose from 'mongoose';

// Must be set before the app is loaded, because the app reads them on import.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= 'test-secret';
process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/brafom_test';

const { default: app } = await import('../src/app.js');
export const { default: User } = await import('../src/models/User.js');
export const { default: Job } = await import('../src/models/Job.js');
export const { default: Bid } = await import('../src/models/Bid.js');

let server;
let base;

export async function start() {
  await mongoose.connection.asPromise();
  // Every run wipes the database, so refuse anything that is not a test one.
  assert.match(mongoose.connection.name, /_test$/, 'Tests only run on a database whose name ends in _test');
  await mongoose.connection.dropDatabase();
  await Promise.all([User.syncIndexes(), Job.syncIndexes(), Bid.syncIndexes()]);
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}/api`;
}

export async function stop() {
  await new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); });
  await mongoose.disconnect();
}

export async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

let n = 0;
export async function account(role) {
  n += 1;
  const { status, data } = await call('POST', '/auth/register', {
    body: { email: `${role}${n}@test.example`, password: 'secret-pass', name: `${role} ${n}`, roles: [role] },
  });
  assert.equal(status, 201);
  const user = await User.findOne({ email: `${role}${n}@test.example` });
  return { token: data.token, id: String(user._id), email: user.email };
}

export async function postJob(client, changes = {}) {
  const { status, data } = await call('POST', '/jobs', {
    token: client.token,
    body: {
      title: 'Repair a leaking polytank',
      description: 'The float valve does not shut off and the tank drips.',
      category: 'Home Repairs',
      budget: 950,
      deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
      intake_details: { location: 'Adenta, Accra', issue_type: 'Plumbing', access_window: 'Weekdays' },
      ...changes,
    },
  });
  assert.equal(status, 201, JSON.stringify(data));
  return data;
}

export const bidBody = (jobId, amount = 815) => ({
  job_id: jobId,
  amount,
  note: 'I can do this.',
  proposal: {
    timeline_days: 2,
    supervision_plan: 'I will be on site.',
    milestone_plan: 'Valve first, then the seal.',
    category_detail: 'New brass float valve.',
  },
});

export const bid = (provider, jobId, amount) =>
  call('POST', '/bids', { token: provider.token, body: bidBody(jobId, amount) });

// Moves a job's closing time into the past without touching its status, which
// is the state a job is in just after its deadline.
export const reachDeadline = (jobId) =>
  Job.updateOne({ _id: jobId }, { $set: { deadline: new Date(Date.now() - 1000), sealed_until: new Date(Date.now() - 1000) } });
