import { useState, type FormEvent } from 'react'
import { BriefcaseBusiness, LockKeyhole } from 'lucide-react'
import { supabase } from './lib/supabase'

export function AuthGate() {
  const [createAccount, setCreateAccount] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true); setMessage(''); setIsError(false)
    try {
      if (createAccount) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password, options: { emailRedirectTo: window.location.origin },
        })
        if (error) throw error
        if (!data.session) setMessage('Check your email to confirm your account, then sign in here.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not sign in. Please try again.')
      setIsError(true)
    } finally { setBusy(false) }
  }
  return <main className="auth-page">
    <section className="auth-card">
      <span className="auth-logo"><BriefcaseBusiness size={22} /></span>
      <div className="auth-eyebrow">YOUR CAREER WORKSPACE</div>
      <h1>{createAccount ? 'Create your account' : 'Welcome to JobTrack'}</h1>
      <p>Sign in to keep your application sheet private and synced to your account.</p>
      <form onSubmit={submit}>
        <label>Email address<input autoComplete="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
        <label>Password<input autoComplete={createAccount ? 'new-password' : 'current-password'} type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} required placeholder="At least 6 characters" /></label>
        {message && <p className={isError ? 'auth-message error' : 'auth-message'} role={isError ? 'alert' : 'status'}>{message}</p>}
        <button className="add-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : createAccount ? <><LockKeyhole size={16} /> Create account</> : 'Sign in'}</button>
      </form>
      <button className="auth-switch" onClick={() => { setCreateAccount(!createAccount); setMessage('') }}>
        {createAccount ? 'Already have an account? Sign in' : 'New to JobTrack? Create an account'}
      </button>
      <small>Your application data is only available to your signed-in account.</small>
    </section>
  </main>
}
