# BraFom API

Every address below starts with `/api`. On your own computer that is `http://localhost:5001/api`. Requests and answers use JSON.

**Login** means that the request needs the header `Authorization: Bearer <token>`. Registering and logging in both return a token, which lasts seven days.

In the API, a client has the role `buyer` and a provider has the role `seller`. Prices are in Ghana cedis.

## Accounts

| Method | Address | Login | What it does |
|---|---|---|---|
| POST | `/auth/register` | No | Creates an account and returns `token` and `user` |
| POST | `/auth/login` | No | Returns `token` and `user` |
| GET | `/auth/me` | Yes | Returns your own account |
| PUT | `/auth/me/profile` | Yes | Changes your name, email, phone, city, skills and other details |
| GET | `/auth/users/:userId` | No | Returns a public profile, without the email, phone number or password |

```json
{
  "email": "ama@example.com",
  "password": "at-least-6-characters",
  "name": "Ama Mensah",
  "roles": ["buyer"]
}
```

`roles` can hold `buyer`, `seller` or both. In a public profile, `is_sample` is true for sample accounts. Reliability figures that were never recorded are `null`.

## Jobs

| Method | Address | Login | What it does |
|---|---|---|---|
| GET | `/jobs` | No | Lists jobs, newest first |
| GET | `/jobs/:id` | Optional | Returns one job and the bids that you may see |
| POST | `/jobs` | Yes | Posts a job |
| PUT | `/jobs/:id` | Owner | Changes the title, description or closing time of an open job |
| DELETE | `/jobs/:id` | Owner | Deletes an open job and its bids |
| POST | `/jobs/:id/close` | Owner | Chooses a bid after bidding has closed |

The list accepts `category`, `status`, `search`, `owner`, `page` and `limit`. `status` can be `open`, `closed`, `completed` or `all`, and the default is `open`. The default `limit` is 20.

The categories are `Home Repairs`, `Tutoring`, `Photography`, `Cleaning`, `Delivery`, `Design & Print`, `Catering` and `IT & Tech Support`.

### Post a job

```json
{
  "title": "Repair a leaking polytank",
  "description": "The float valve does not shut off and the tank drips.",
  "category": "Home Repairs",
  "budget": 950,
  "deadline": "2027-02-01T18:00:00.000Z",
  "intake_details": {
    "location": "Adenta, Accra",
    "issue_type": "Plumbing",
    "access_window": "Weekdays"
  }
}
```

`budget` is the top price and must be at least 50. `deadline` is the closing time and must be in the future. Each category needs its own `intake_details`.

| Category | Required details |
|---|---|
| Home Repairs | `location`, `issue_type`, `access_window` |
| Tutoring | `subject`, `level`, `sessions_per_week` |
| Photography | `shoot_type`, `event_date`, `deliverables` |
| Cleaning | `property_size`, `frequency`, `supplies_provided` |
| Delivery | `pickup_location`, `dropoff_location`, `load_type` |
| Design & Print | `asset_type`, `quantity`, `print_deadline` |
| Catering | `guest_count`, `event_type`, `location` |
| IT & Tech Support | `service_type`, `location`, `timeline` |

### Who sees the bids

`GET /jobs/:id` returns `bids_count`, `bids_sealed` and `bids`.

| Who asks | While bidding is open | After closing |
|---|---|---|
| The client who owns the job | An empty list | Every bid, lowest price first |
| A provider | Only their own bid | Only their own bid |
| A visitor without a login | An empty list | An empty list |

After the client chooses, the winning bid is part of the job and is public.

### Choose a bid

```json
{ "bid_id": "the id of the bid" }
```

The server refuses this before closing, and it refuses a second choice. The closing time cannot change after the first bid.

## Bids

| Method | Address | Login | What it does |
|---|---|---|---|
| POST | `/bids` | Provider | Sends a bid |
| GET | `/bids/my-bids` | Yes | Lists your own bids with their jobs |
| GET | `/bids/job/:jobId` | Yes | Returns the bids that you may see, by the same rules as above |
| POST | `/bids/:id/withdraw` | Bidder | Withdraws a bid while bidding is open |

```json
{
  "job_id": "the id of the job",
  "amount": 815,
  "note": "Optional message",
  "proposal": {
    "timeline_days": 2,
    "category_detail": "New brass float valve, parts included",
    "milestone_plan": "Inspect, replace the valve, test",
    "supervision_plan": "A WhatsApp message after each step"
  }
}
```

`amount` must be at least 50 and no more than the top price. Every field in `proposal` is required. You can bid once on each job, and never on your own.

## Work

These addresses work only for the client and the chosen provider, and only at the right stage.

| Method | Address | Who | Stage | What it does |
|---|---|---|---|---|
| GET | `/jobs/:id/workflow` | Both | Any | Returns the job and your role in it |
| PUT | `/jobs/:id/contract` | Client | `contract` | Changes `scope`, `deadline` or `agreed_price`, and clears both agreements |
| POST | `/jobs/:id/contract/confirm` | Both | `contract` | Agrees to the terms |
| POST | `/jobs/:id/escrow/deposit` | Client | `escrow` | Records the simulated payment |
| POST | `/jobs/:id/work/start` | Provider | `in_progress` | Marks the work as started |
| POST | `/jobs/:id/work/progress` | Provider | `in_progress` | Adds a progress `message` |
| POST | `/jobs/:id/work/submit` | Provider | `in_progress` | Sends the work for approval, with an optional `note` and `deliverable_url` |
| POST | `/jobs/:id/review/approve` | Client | `review` | Approves the work and completes the job |
| POST | `/jobs/:id/review/request-revision` | Client | `review` | Asks for one correction, with an optional `reason` |
| POST | `/jobs/:id/dispute` | Client | `review` | Records a dispute, with an optional `reason` |
| POST | `/jobs/:id/workflow/check-timeout` | Both | `review` | Completes the job if the client has not answered for 48 hours |

**No card is charged and no money is held.** The payment step only records a date, so that the job can move to the next stage. The agreed price cannot be lower than the chosen bid.

## Reviews

| Method | Address | Login | What it does |
|---|---|---|---|
| POST | `/reviews` | Client or chosen provider | Reviews the other person, once for each job |
| GET | `/reviews/seller/:sellerId` | No | Returns a person's reviews, count and average |
| GET | `/reviews/job/:jobId` | Client or chosen provider | Returns the reviews of one job |

A review needs a `job_id` and a `rating` from 1 to 5. A `comment` is optional.

## Totals

These addresses need no login. They return totals and averages, which include the sample data.

| Method | Address | What it returns |
|---|---|---|
| GET | `/analytics/market` | Jobs, providers and savings |
| GET | `/analytics/categories` | Average top price and winning bid in each category |
| GET | `/analytics/bids` | Number of bids on each job |

## Health

`GET /health/db` runs a real database query. It returns 200 when the database answers and 503 when it does not.

## Errors

Most errors look like this.

```json
{ "error": "Bidding has closed for this job" }
```

If a field is missing or wrong, the answer has a list named `errors`, and each item has a `msg` and a `path`.

| Status | Meaning |
|---|---|
| 400 | The request is wrong, or the job is not at the right stage |
| 401 | The token is missing, wrong or expired |
| 403 | You are not allowed to do this |
| 404 | It does not exist |
| 503 | The database is unavailable |

There is no limit on the number of requests.
