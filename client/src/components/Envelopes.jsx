import { count } from '../lib/format'

const MOST = 9

// One envelope for each bid. Above nine, only the number.
export default function Envelopes({ bids = 0, label }) {
  return (
    <span className="envelopes">
      {bids <= MOST && Array.from({ length: bids }, (_, i) => (
        <svg key={i} aria-hidden="true" viewBox="0 0 30 21">
          <rect x="1" y="1" width="28" height="19" rx="2" />
          <path d="M2 3l13 9 13-9" />
          <circle cx="15" cy="12" r="3.4" />
        </svg>
      ))}
      <span>{label || (bids ? count(bids, 'bid') : 'No bids yet')}</span>
    </span>
  )
}
