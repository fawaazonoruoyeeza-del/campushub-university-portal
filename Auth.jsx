import { useState } from 'react'
import { GraduationCap, LockKeyhole, Mail } from 'lucide-react'
import { supabase } from './supabase'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSignIn(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

    if (signInError) setError(signInError.message)
    setLoading(false)
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20, background: '#f5f6fb', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <form onSubmit={handleSignIn} style={{ width: '100%', maxWidth: 420, background: '#fff', padding: 32, borderRadius: 20 }}>
        <div style={{ color: '#6547d8', marginBottom: 20 }}>
          <GraduationCap size={30} />
        </div>
        <p style={{ color: '#6547d8', fontWeight: 800 }}>CAMPUSHUB PORTAL</p>
        <h1>Admin sign in</h1>
        <p>Sign in with your authorised administrator account.</p>

        <label>Email address</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #dce1ea', borderRadius: 10, padding: '0 12px', margin: '8px 0 18px' }}>
          <Mail size={17} />
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Admin email" style={{ width: '100%', padding: 13, border: 0, outline: 0 }} />
        </div>

        <label>Password</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #dce1ea', borderRadius: 10, padding: '0 12px', margin: '8px 0 18px' }}>
          <LockKeyhole size={17} />
          <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" style={{ width: '100%', padding: 13, border: 0, outline: 0 }} />
        </div>

        {error && <p style={{ color: '#b42318' }}>{error}</p>}

        <button type="submit" disabled={loading} style={{ width: '100%', padding: 14, border: 0, borderRadius: 10, background: '#6547d8', color: 'white', fontWeight: 700 }}>
          {loading ? 'Signing in...' : 'Sign in securely'}
        </button>
      </form>
    </main>
  )
}
