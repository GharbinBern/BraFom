import { useDemoLogin } from '../lib/useDemoLogin'
import { FormError } from './Status'

export default function DemoButtons({ then }) {
  const { signIn, busy, error, slow } = useDemoLogin(then)
  return (
    <div className="demo">
      <div className="demo-buttons">
        <button type="button" className="btn btn-yellow btn-big" disabled={!!busy} onClick={() => signIn('buyer')}>
          {busy === 'buyer' ? 'Signing in' : 'Try it as a client'}
        </button>
        <button type="button" className="btn btn-on-teal btn-big" disabled={!!busy} onClick={() => signIn('seller')}>
          {busy === 'seller' ? 'Signing in' : 'Try it as a provider'}
        </button>
      </div>
      <p role="status">
        {slow ? 'Waking the server. This can take a minute.' : 'Demo accounts, no sign-up needed.'}
      </p>
      <FormError>{error}</FormError>
    </div>
  )
}
