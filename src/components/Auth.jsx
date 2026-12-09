import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function Auth({ onAuth }) {
  const [mode,       setMode]       = useState('login')   // 'login' | 'signup'
  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState('')
  const [info,       setInfo]       = useState('')
  const [showReset,  setShowReset]  = useState(false)
  const [resetSent,  setResetSent]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setInfo('Account created! Check your email to confirm, then log in.')
        setMode('login')
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        onAuth(data.session)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (error) throw error
      setResetSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 8,
    color: '#fff',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
  }

  const labelStyle = {
    display: 'block',
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 6,
    letterSpacing: 0.5,
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
      padding: 24,
    }}>
      <div style={{
        width: '100%',
        maxWidth: 400,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 16,
        padding: 40,
        boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 56,
            height: 56,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            borderRadius: 14,
            marginBottom: 16,
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>
            CyberResilience Assessor
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>NIST CSF 2.0 · Assessment Platform</p>
        </div>

        {/* ── FORGOT PASSWORD SCREEN ── */}
        {showReset ? (
          resetSent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>📧</div>
              <h2 style={{ color: '#fff', fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Check your email</h2>
              <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 24 }}>
                We've sent a password reset link to <strong style={{ color: '#c4b5fd' }}>{email}</strong>.
                Click the link in the email to set a new password.
              </p>
              <button
                onClick={() => { setShowReset(false); setResetSent(false); setError('') }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6366f1',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                ← Back to Sign In
              </button>
            </div>
          ) : (
            <>
              <h2 style={{ color: '#fff', fontSize: 16, fontWeight: 700, marginBottom: 8, textAlign: 'center' }}>
                Reset your password
              </h2>
              <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 24, textAlign: 'center' }}>
                Enter your email and we'll send you a reset link.
              </p>
              <form onSubmit={handleReset}>
                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    style={inputStyle}
                  />
                </div>

                {error && (
                  <div style={{
                    background: 'rgba(239,68,68,0.15)',
                    border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: 8,
                    padding: '10px 14px',
                    color: '#fca5a5',
                    fontSize: 13,
                    marginBottom: 16,
                  }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading} style={{
                  width: '100%',
                  padding: '12px 0',
                  background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none',
                  borderRadius: 8,
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  marginBottom: 16,
                }}>
                  {loading ? 'Sending…' : 'Send Reset Link'}
                </button>

                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => { setShowReset(false); setError('') }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#6366f1',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    ← Back to Sign In
                  </button>
                </div>
              </form>
            </>
          )
        ) : (
          /* ── NORMAL LOGIN / SIGNUP SCREEN ── */
          <>
            {/* Tab toggle */}
            <div style={{
              display: 'flex',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 10,
              padding: 4,
              marginBottom: 28,
            }}>
              {['login', 'signup'].map(m => (
                <button key={m} onClick={() => { setMode(m); setError(''); setInfo('') }}
                  style={{
                    flex: 1,
                    padding: '8px 0',
                    borderRadius: 7,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    transition: 'all 0.2s',
                    background: mode === m ? 'rgba(99,102,241,0.8)' : 'transparent',
                    color: mode === m ? '#fff' : '#94a3b8',
                  }}>
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>EMAIL ADDRESS</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: mode === 'login' ? 8 : 24 }}>
                <label style={labelStyle}>PASSWORD</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder={mode === 'signup' ? 'At least 6 characters' : '••••••••'}
                  style={inputStyle}
                />
              </div>

              {/* Forgot password link — login mode only */}
              {mode === 'login' && (
                <div style={{ textAlign: 'right', marginBottom: 20 }}>
                  <button
                    type="button"
                    onClick={() => { setShowReset(true); setError(''); setInfo('') }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#818cf8',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 500,
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.15)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  color: '#fca5a5',
                  fontSize: 13,
                  marginBottom: 16,
                }}>
                  {error}
                </div>
              )}

              {info && (
                <div style={{
                  background: 'rgba(34,197,94,0.15)',
                  border: '1px solid rgba(34,197,94,0.3)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  color: '#86efac',
                  fontSize: 13,
                  marginBottom: 16,
                }}>
                  {info}
                </div>
              )}

              <button type="submit" disabled={loading} style={{
                width: '100%',
                padding: '12px 0',
                background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                border: 'none',
                borderRadius: 8,
                color: '#fff',
                fontSize: 14,
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                letterSpacing: 0.3,
              }}>
                {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <p style={{ textAlign: 'center', color: '#64748b', fontSize: 12, marginTop: 24 }}>
          University of Greenwich · MSc MBIT Dissertation
        </p>
      </div>
    </div>
  )
}
