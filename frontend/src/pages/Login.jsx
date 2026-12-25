import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../api/supabase'
import { useSession } from '../context/session'
import { Brand } from '../components/ui/Brand'

const labels = {
  login: ['Welcome back', 'Sign in to your workspace.', 'Sign in'],
  register: ['Create an account', 'Use your work email address.', 'Create account'],
  forgot: ['Reset password', 'Enter your email to get a reset link.', 'Send reset link'],
  reset: ['New password', 'Set a new password for your account.', 'Save password'],
}

export default function Login({ reset = false }) {
  const { user } = useSession()
  const navigate = useNavigate()
  const [mode, setMode] = useState(reset ? 'reset' : 'login')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [heading, description, button] = labels[mode]
  function switchMode(next) {
    setMode(next)
    setMessage('')
    setError('')
    setShow(false)
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget))
    try {
      if (!supabase) throw new Error('Sign-in is unavailable. Supabase is not configured.')
      const auth = supabase.auth
      const result = await ({
        login: () => auth.signInWithPassword({ email, password }),
        register: () => auth.signUp({ email, password }),
        forgot: () => auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/reset-password' }),
        reset: () => auth.updateUser({ password }),
      })[mode]()
      if (result.error) throw result.error
      if (mode === 'reset') navigate('/dashboard', { replace: true })
      if (mode === 'forgot') setMessage('Check your inbox for the reset link.')
      if (mode === 'register') setMessage('Check your email to confirm your account, then ask HR to link it.')
    } catch (err) {
      const unreachable = err.name === 'AuthRetryableFetchError' ||
        /failed to fetch|networkerror|load failed/i.test(err.message)
      setError(unreachable
        ? 'The sign-in service is unreachable. Try again later or contact HR if this continues.'
        : err.message)
    } finally {
      setBusy(false)
    }
  }
  return <main className="auth">
    <section className="auth-panel">
      <Brand />
      <div className="auth-content">
        <h1>{heading}</h1><p>{description}</p>
        {reset && !user ? <p role="alert">This reset link is invalid or expired.</p> :
        <form onSubmit={submit} key={mode}>
          {!reset && <label>Work email<input type="email" name="email" placeholder="you@company.com" autoComplete="email" required /></label>}
          {mode !== 'forgot' && <div className="password">
            <label>Password<input name="password" type={show ? 'text' : 'password'} minLength={mode === 'login' ? 1 : 8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></label>
            <button className="icon" type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</button>
          </div>}
          {mode === 'login' && <button className="link forgot" type="button" onClick={() => switchMode('forgot')}>Forgot password?</button>}
          {error && <div role="alert">{error}</div>}
          {message && <div role="status">{message}</div>}
          <button disabled={busy}>{busy ? 'Please wait…' : button}<ArrowRight /></button>
        </form>}
        {mode === 'login' ? <p>New here? <button className="link" onClick={() => switchMode('register')}>Create account</button></p>
          : <Link to="/login" onClick={() => switchMode('login')}><ArrowLeft />Back to sign in</Link>}
      </div>
      <small>HRMS · People workspace</small>
    </section>
    <div className="mosaic" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => <span key={i} />)}
    </div>
  </main>
}
