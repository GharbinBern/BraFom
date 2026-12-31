// Sealed-bid rules, in one place.
//
// Until `sealed_until`, nobody can read the bids: the client sees only how many
// there are, and each provider sees only their own. After it, no bid is
// accepted and the client can read every bid and choose one.
export const biddingIsOpen = (job, now = new Date()) =>
  job.status === 'open' && new Date(job.sealed_until) > now;
