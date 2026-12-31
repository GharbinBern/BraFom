import { count, longDay, money, shortDay } from '../lib/format'
import { jobPlace } from '../lib/jobs'

const TILTS = [-5, 3, -2, 6, -4, 2, 5, -3, 4]
const SIZES = [
  { size: 38, chars: 19, lines: 1, top: 192, step: 0 },
  { size: 28, chars: 27, lines: 2, top: 170, step: 29 },
  { size: 22, chars: 35, lines: 3, top: 163, step: 22 },
]

const wrap = (text, chars) => {
  const lines = ['']
  text.split(/\s+/).forEach((word) => {
    const next = `${lines[lines.length - 1]} ${word}`.trim()
    if (next.length <= chars) lines[lines.length - 1] = next
    else lines.push(word)
  })
  return lines.filter(Boolean)
}

// The largest lettering that fits the board
const layTitle = (title) => {
  for (const fit of SIZES) {
    const lines = wrap(title, fit.chars)
    if (lines.length <= fit.lines && lines.every((line) => line.length <= fit.chars)) return { ...fit, lines }
  }
  const last = SIZES[SIZES.length - 1]
  const lines = wrap(title, last.chars).slice(0, last.lines)
  lines[last.lines - 1] += '…'
  return { ...last, lines }
}

const Awning = () => (
  <>
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d={`M${i * 52} 0h52v58a26 26 0 0 1-52 0z`} fill={i % 2 ? '#fff' : '#c4261d'} />
    ))}
    <rect width="520" height="10" fill="#14292b" />
  </>
)

// The kiosk picture. Without a job it shows the empty board.
export default function Sign({ job }) {
  const bids = job?.bids_count || 0
  const title = job && layTitle(job.title)
  const place = job && jobPlace(job)
  const shown = bids <= TILTS.length ? bids : 0
  const start = 256 - (shown * 47 - 5) / 2
  const label = job
    ? `A painted shop sign for the job "${job.title}", with a top price of ${money(job.budget)} and ${count(bids, 'sealed bid')}`
    : 'A painted shop sign'

  return (
    <svg className="sign" role="img" aria-label={label} viewBox="0 0 520 470">
      <rect x="14" y="40" width="492" height="430" fill="#0b7d86" />
      <rect x="14" y="40" width="492" height="64" fill="#064a51" />
      <path d="M92 80v52M428 80v52" stroke="#14292b" strokeWidth="5" />
      <path d="M52 140h424v204H52z" fill="#064a51" />
      <rect x="44" y="130" width="424" height="204" rx="6" fill="#fff" stroke="#14292b" strokeWidth="4" />
      <rect x="54" y="140" width="404" height="184" rx="3" fill="none" stroke="#c4261d" strokeWidth="4" />
      <rect x="84" y="240" width="344" height="66" fill="#ffd23f" />
      <rect x="44" y="410" width="432" height="16" fill="#14292b" />
      {job && (
        <>
          {title.lines.map((line, i) => (
            <text key={line} x="256" y={title.top + i * title.step} textAnchor="middle" className="sign-letters" fontSize={title.size} fill="#075e66">{line}</text>
          ))}
          <text x="256" y="228" textAnchor="middle" fontWeight="600" fontSize="18" fill="#14292b">
            {[place, `Closes ${shortDay(job.deadline)}`].filter(Boolean).join('. ')}
          </text>
          <text x="100" y="281" fontWeight="700" fontSize="21" fill="#14292b">Top price</text>
          <text x="412" y="288" textAnchor="end" className="sign-letters" fontSize="42" fill="#14292b">{money(job.budget)}</text>
          {TILTS.slice(0, shown).map((tilt, i) => (
            <g key={tilt} transform={`translate(${start + i * 47} ${i % 2 ? 377 : 372}) rotate(${tilt})`}>
              <rect width="42" height="29" rx="2" fill="#fff" stroke="#14292b" strokeWidth="2.5" />
              <path d="M1 2l20 14L41 2" fill="none" stroke="#14292b" strokeWidth="2.5" />
              <circle cx="21" cy="16" r="5" fill="#c4261d" />
            </g>
          ))}
          <text x="256" y="454" textAnchor="middle" fontWeight="700" fontSize="20" fill="#fff">
            {bids ? `${count(bids, 'sealed bid')}, to open on ${longDay(job.deadline)}` : `No bids yet. Closes on ${longDay(job.deadline)}`}
          </text>
        </>
      )}
      <Awning />
    </svg>
  )
}
