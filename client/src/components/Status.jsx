import { useSlow } from '../lib/useLoad'
import { errorText } from '../lib/errors'

// Quiet blocks in the shape of a list while it loads
export function Blocks({ rows = 4 }) {
  const slow = useSlow(true)
  return (
    <div className="blocks" role="status">
      <span className="visually-hidden">Getting the page ready</span>
      {slow && <p>Waking the server. This can take a minute.</p>}
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="blocks-row" aria-hidden="true"><i /><i /><i /></div>
      ))}
    </div>
  )
}

export function LoadError({ error, retry }) {
  return (
    <div className="notice" role="alert">
      <p>{errorText(error, 'This could not be loaded.')}</p>
      <button type="button" className="btn btn-plain" onClick={retry}>Try again</button>
    </div>
  )
}

export function FormError({ children }) {
  return children ? <p className="form-error" role="alert">{children}</p> : null
}
