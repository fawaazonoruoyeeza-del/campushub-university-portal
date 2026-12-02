
import { useEffect, useState } from 'react'
import { GraduationCap, LockKeyhole, Mail } from 'lucide-react'
import { supabase } from './supabase'

export default function Auth({ initialMode = 'login' }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [mode, setMode] = useState(initialMode)

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update')
        setMessage('Enter your new password below.')
        setError('')
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: window.location.origin }
        )
        if (error) throw error
        setMessage('Password reset email sent. Check your inbox.')
      } else if (mode === 'update') {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        await supabase.auth.signOut()
window.location.replace(window.location.pathname)
setMessage('Password updated successfully. You can now sign in.')
setPassword('')
setMode('login')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })
        if (error) throw error
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20, background: '#f5f6fb', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 420, background: '#fff', padding: 32, borderRadius: 20 }}>
        <div style={{ color: '#6547d8', marginBottom: 20 }}>
          <GraduationCap size={30} />
        </div>

        <p style={{ color: '#6547d8', fontWeight: 800 }}>CAMPUSHUB PORTAL</p>

        <h1>
          {mode === 'forgot' ? 'Reset password' : mode === 'update' ? 'Choose new password' : 'Admin sign in'}
        </h1>

        <p>
          {mode === 'forgot'
            ? 'Enter your admin email to receive a password reset link.'
            : mode === 'update'
              ? 'Create a new password for your account.'
              : 'Sign in with your authorised administrator account.'}
        </p>

        {mode !== 'update' && (
  <>
    <label>Email address</label>        <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #dce1ea', borderRadius: 10, padding: '0 12px', margin: '8px 0 18px' }}>
          <Mail size={17} />
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Admin email"
            style={{ width: '100%', padding: 13, border: 0, outline: 0 }}
          />
        </div>
  </>
)}
        {mode !== 'forgot' && (
          <>
            <label>{mode === 'update' ? 'New password' : 'Password'}</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #dce1ea', borderRadius: 10, padding: '0 12px', margin: '8px 0 18px' }}>
              <LockKeyhole size={17} />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={mode === 'update' ? 'New password' : 'Password'}
                style={{ width: '100%', padding: 13, border: 0, outline: 0 }}
              />
            </div>
          </>
        )}

        {error && <p style={{ color: '#b42318' }}>{error}</p>}
        {message && <p style={{ color: '#16803c' }}>{message}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: 14, border: 0, borderRadius: 10, background: '#6547d8', color: 'white', fontWeight: 700 }}
        >
          {loading ? 'Please wait...' : mode === 'forgot' ? 'Send reset email' : mode === 'update' ? 'Update password' : 'Sign in securely'}
        </button>

        {mode === 'login' && (
          <p style={{ textAlign: 'center', marginTop: 18 }}>
            <button type="button" onClick={() => { setMode('forgot'); setError(''); setMessage('') }} style={{ border: 0, background: 'none', color: '#6547d8', fontWeight: 700 }}>
              Forgot Password?
            </button>
          </p>
        )}

        {mode !== 'login' && (
          <p style={{ textAlign: 'center', marginTop: 18 }}>
            <button type="button" onClick={() => { setMode('login'); setError(''); setMessage('') }} style={{ border: 0, background: 'none', color: '#6547d8', fontWeight: 700 }}>
              Back to sign in
            </button>
          </p>
        )}
      </form>
    </main>
  )
}
