import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

// Returns an error message, or '' when the new password can be saved
export function checkNewPassword(password, confirm) {
  if (password.length < 6) return 'Password must be at least 6 characters.'
  if (password !== confirm) return 'The two passwords do not match.'
  return ''
}

// Shown after the user opens a password reset link
export default function NewPassword({ onDone, updatePassword = p => supabase.auth.updateUser({ password: p }) }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const problem = checkNewPassword(password, confirm)
    if (problem) return setError(problem)
    setLoading(true)
    const { error: err } = await updatePassword(password)
    setLoading(false)
    if (err) return setError(err.message)
    setDone(true)
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, color: '#fff',
    fontSize: 14, outline: 'none', boxSizing: 'border-box',
  }
  const labelStyle = { display: 'block', color: '#94a3b8', fontSize: 12, fontWeight: 600, marginBottom: 6, letterSpacing: 0.5 }
  const buttonStyle = {
    width: '100%', padding: '12px 0', border: 'none', borderRadius: 8, color: '#fff', fontSize: 14, fontWeight: 700,
    background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    cursor: loading ? 'not-allowed' : 'pointer',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)', padding: 24,
    }}>
      <div style={{
        width: '100%', maxWidth: 400, background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 40, boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
      }}>
        <h2 style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 8, textAlign: 'center' }}>Set a new password</h2>
        {done ? (
          <>
            <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 24, textAlign: 'center' }}>
              Your password has been changed.
            </p>
            <button type="button" onClick={onDone} style={buttonStyle}>Continue</button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 24, textAlign: 'center' }}>
              Choose a new password for your account.
            </p>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle} htmlFor="new-password">NEW PASSWORD</label>
              <input id="new-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={inputStyle} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle} htmlFor="confirm-password">CONFIRM PASSWORD</label>
              <input id="confirm-password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required style={inputStyle} />
            </div>
            {error && (
              <div role="alert" style={{
                background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8,
                padding: '10px 14px', color: '#fca5a5', fontSize: 13, marginBottom: 16,
              }}>{error}</div>
            )}
            <button type="submit" disabled={loading} style={buttonStyle}>{loading ? 'Saving…' : 'Save new password'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
