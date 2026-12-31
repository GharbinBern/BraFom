import { useId } from 'react'

// A labelled input, textarea or select
export default function Field({ label, hint, as: Tag = 'input', children, ...rest }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...rest}>{children}</Tag>
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    </div>
  )
}
