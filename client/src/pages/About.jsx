import Page, { BandTitle } from '../components/Page'
import { REPO_URL } from '../lib/jobs'
import '../styles/about.css'

export default function AboutPage() {
  return (
    <Page title="About this project" band={<BandTitle title="About this project"><p>A sealed-bid marketplace for local jobs in Ghana.</p></BandTitle>}>
      <article className="section about">
        <h2>What it is</h2>
        <p>
          I built BraFom as a portfolio project. A client posts a job and names the most they will pay. Providers
          send bids at or below that price. The client compares the bids on closing day and chooses one.
        </p>
        <p>The jobs, people and reviews on this site are sample data. You can try both sides with the demo accounts.</p>

        <h2 id="how-it-works">How sealed bidding works</h2>
        <ol>
          <li><strong>The client posts a job</strong> with a top price and a closing day.</li>
          <li><strong>Providers bid once each.</strong> Until closing, everyone sees how many bids there are and nobody sees the prices. A provider sees only their own bid.</li>
          <li><strong>The bids open on closing day.</strong> The client compares price, rating and plan. The cheapest bid does not have to win.</li>
          <li><strong>The work begins</strong> after both sides agree to the terms. The client approves the result, and each side can review the other.</li>
        </ol>

        <h2>How the server keeps bids sealed</h2>
        <p>The website could hide prices and still send them to the browser. So I put these rules on the server.</p>
        <ul>
          <li>Before closing, the server sends the client the number of bids and nothing else about them.</li>
          <li>It uses its own clock. It refuses late bids and early choices.</li>
          <li>The closing date is fixed after the first bid.</li>
          <li>A unique database index allows one bid for each provider on a job.</li>
          <li>If two choices arrive at the same moment, one is accepted and the other is refused.</li>
        </ul>
        <p>Automated tests cover these rules.</p>

        <h2>What is simulated</h2>
        <p>
          Payments. The site records that a payment happened so the job can move to the next step. No card is
          charged and no money is held. The site sends no email.
        </p>

        <h2>What I used</h2>
        <p>
          React and Vite for the website, Node.js and Express for the API, and MongoDB for the data. The website
          runs on Vercel, the API on Render and the database on MongoDB Atlas.
        </p>
        <p><a href={REPO_URL}>Read the code on GitHub</a></p>
      </article>
    </Page>
  )
}
