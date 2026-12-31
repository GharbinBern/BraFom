# BraFom

BraFom is a sealed-bid marketplace for local jobs in Ghana. A client posts a job and names the most they will pay. Providers send bids at or below that price, and nobody can see the prices until bidding closes. The client then compares price, rating and plan, and chooses one provider. The cheapest bid does not have to win.

I built it as a portfolio project. **Payments are simulated. No card is charged and no money is held.**

**[Open the live site](https://brafom.vercel.app)**

The home page has a button for each demo account, so you do not need to sign up. The free server sleeps when nobody uses it, and the first visit can take up to a minute.

| Demo account | Email | Password |
|---|---|---|
| Client | `demo.buyer@brafom.gh` | `Demo1234` |
| Provider | `demo.seller@brafom.gh` | `Demo1234` |

![The home page, with a job on a shop sign and four sealed bids below it](docs/home.png)

![A client comparing five opened bids by price, rating and plan](docs/choose-a-bid.png)

## How sealed bidding works

1. The client posts a job with a top price and a closing time.
2. Each provider can bid once. Until closing, the client sees only the number of bids, and a provider sees only their own bid.
3. The bids open at the closing time, and the client chooses one.
4. Both sides agree to the terms, and the client records the simulated payment.
5. The provider does the work. The client approves it, which releases the simulated payment, or asks for one correction.
6. Each side can review the other.

The website could hide the prices and still send them to the browser. The server enforces the rules instead.

| Rule | Where it is enforced |
|---|---|
| Bidding is open only until the closing time, by the server's clock | [`server/src/auction.js`](server/src/auction.js) |
| The client receives no bids before closing | `GET /:id` in [`routes/jobs.js`](server/src/routes/jobs.js) and `GET /job/:jobId` in [`routes/bids.js`](server/src/routes/bids.js) |
| A late bid is refused, even while the job is closing | `POST /` in [`routes/bids.js`](server/src/routes/bids.js) |
| A provider can bid once on each job | A unique index in [`models/Bid.js`](server/src/models/Bid.js) |
| The client cannot choose early, and two choices at the same moment pick one provider | `POST /:id/close` in [`routes/jobs.js`](server/src/routes/jobs.js) |
| The closing time is fixed after the first bid | `PUT /:id` in [`routes/jobs.js`](server/src/routes/jobs.js) |

## How it is built

```mermaid
flowchart LR
  W["Website<br/>React and Vite, on Vercel"] -->|JSON over HTTPS| A["API<br/>Node.js and Express, on Render"]
  A -->|Mongoose| D[("Database<br/>MongoDB Atlas")]
  C["Daily job on Vercel"] -->|Keeps the database active| A
```

The website is in `client` and the API is in `server`. Every address is described in [API.md](API.md).

### Data model

| Collection | What it holds | Links to |
|---|---|---|
| Users | Name, email, hashed password, roles and average rating | |
| Provider profiles | Skills, city and checks | One user |
| Jobs | Description, category, top price, closing time, terms and stage | The client and the chosen bid |
| Bids | Price, days needed, plan and status | One job and one provider |
| Reviews | Rating and comment | One job, the reviewer and the person reviewed |

A job moves through the stages `bidding`, `contract`, `escrow`, `in_progress`, `review` and `completed`. The client can also raise a dispute during the review. The `escrow` stage is only a label for the simulated payment.

## Run it on your computer

You need Node.js 22 and a MongoDB database, either local or on Atlas.

Start the API first.

```bash
git clone https://github.com/GharbinBern/BraFom.git
cd BraFom/server
npm install
cp .env.example .env
npm run dev
```

The example settings expect MongoDB on your own computer. Change `MONGODB_URI` in `server/.env` if yours is somewhere else, and set `JWT_SECRET` to a long random string.

To load the sample jobs and demo accounts, run this in `server`.

```bash
npm run seed
```

> **Warning.** This command deletes everything in the database before it loads the sample data. Use it only on an empty or local database.

Start the website in a second terminal.

```bash
cd BraFom/client
npm install
cp .env.example .env
npm run dev
```

The website opens on `http://localhost:3001` and the API runs on `http://localhost:5001`.

## Tests

The tests start the real API and use a real MongoDB. They cover the sealed-bid rules, simultaneous requests, account privacy, the order of the job stages and the sample data.

```bash
cd server
npm test
```

They use `mongodb://127.0.0.1:27017/brafom_test` unless you set `MONGODB_TEST_URI`. Each run wipes that database, so the tests refuse any database whose name does not end in `_test`.

GitHub runs the tests on every push. It also checks the website's code and builds it.

## Known limits

- Payments are simulated.
- The site sends no email messages. Notifications appear only on the site.
- There is no limit on login attempts.
- The jobs, people, reviews and identity checks on the live site are sample data.
- A dispute is recorded, but there are no tools to settle it.
- A provider who withdraws a bid cannot bid on that job again.

## License

BraFom is available under the [MIT License](LICENSE).
