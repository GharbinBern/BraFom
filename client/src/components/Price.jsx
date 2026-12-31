import { money } from '../lib/format'

export default function Price({ amount, className = '' }) {
  return <span className={`price ${className}`}>{money(amount)}</span>
}

// The yellow box in a job's title band
export function PriceBox({ label, amount }) {
  return (
    <div className="price-box">
      <span>{label}</span>
      <Price amount={amount} />
    </div>
  )
}
