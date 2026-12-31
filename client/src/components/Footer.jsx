import { REPO_URL } from '../lib/jobs'

export default function Footer() {
  return (
    <footer className="footer">
      <span className="wordmark">BraFom</span>
      <span className="footer-text">A portfolio project by Bernard Gharbin. Payments are simulated and no money moves.</span>
      <a href={REPO_URL}>Code on GitHub</a>
    </footer>
  )
}
