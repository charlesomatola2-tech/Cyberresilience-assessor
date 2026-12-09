import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import { getTotalScore, getOverallTier } from '../utils/scoring.js'

function TierDot({ tier }) {
  const colors = { 1: '#ef4444', 2: '#f97316', 3: '#eab308', 4: '#22c55e' }
  return (
    <span style={{
      display: 'inline-block',
      width: 10, height: 10,
      borderRadius: '50%',
      background: colors[tier] || '#94a3b8',
      marginRight: 6,
      flexShrink: 0,
    }} />
  )
}

export default function History({ onBack, onLoadAssessment }) {
  const [records,  setRecords]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('assessments')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setRecords(data || [])
    setLoading(false)
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    const { error } = await supabase.from('assessments').delete().eq('id', id)
    if (error) setError(error.message)
    else setRecords(r => r.filter(x => x.id !== id))
    setDeleting(null)
  }

  const tierLabel = (score) => {
    if (score >= 3.5) return { t: 4, label: 'Adaptive' }
    if (score >= 2.5) return { t: 3, label: 'Repeatable' }
    if (score >= 1.5) return { t: 2, label: 'Risk-Informed' }
    return { t: 1, label: 'Partial' }
  }

  return (
    <div className="page" style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
        borderRadius: 16,
        padding: '28px 32px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div>
          <div style={{ fontSize: 10, color: '#a5b4fc', fontWeight: 700, letterSpacing: 1, marginBottom: 6 }}>
            ASSESSMENT HISTORY
          </div>
          <h2 style={{ color: '#fff', margin: 0, fontSize: 20 }}>Past Assessments</h2>
          <p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: 13 }}>
            {records.length} saved assessment{records.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={onBack} style={{
          padding: '10px 20px',
          background: 'rgba(255,255,255,0.1)',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: 8,
          color: '#fff',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}>
          ← New Assessment
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', color: '#64748b', padding: 48 }}>
          Loading your assessments…
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 10,
          padding: '14px 18px',
          color: '#fca5a5',
          marginBottom: 16,
        }}>
          {error}
        </div>
      )}

      {!loading && records.length === 0 && !error && (
        <div style={{
          textAlign: 'center',
          padding: '60px 24px',
          color: '#475569',
          background: 'rgba(255,255,255,0.02)',
          border: '1px dashed rgba(255,255,255,0.08)',
          borderRadius: 12,
        }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📋</div>
          <p style={{ fontSize: 15, margin: 0 }}>No saved assessments yet.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>Complete an assessment and it will appear here.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {records.map(rec => {
          const avg = rec.total_score != null
            ? (rec.total_score / 6).toFixed(2)
            : '—'
          const tier = rec.total_score != null ? tierLabel(rec.total_score / 6) : null
          const date = new Date(rec.created_at).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric',
          })

          return (
            <div key={rec.id} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12,
              padding: '18px 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                  {rec.org_name}
                </div>
                <div style={{ color: '#64748b', fontSize: 12 }}>
                  {rec.sector} · {rec.size} · {date}
                </div>
              </div>

              {tier && (
                <div style={{ display: 'flex', alignItems: 'center', minWidth: 140 }}>
                  <TierDot tier={tier.t} />
                  <span style={{ color: '#94a3b8', fontSize: 13 }}>
                    Tier {tier.t} — {tier.label}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => onLoadAssessment(rec)}
                  style={{
                    padding: '7px 14px',
                    background: 'rgba(99,102,241,0.2)',
                    border: '1px solid rgba(99,102,241,0.4)',
                    borderRadius: 7,
                    color: '#a5b4fc',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}>
                  View
                </button>
                <button
                  onClick={() => handleDelete(rec.id)}
                  disabled={deleting === rec.id}
                  style={{
                    padding: '7px 14px',
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 7,
                    color: '#fca5a5',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: deleting === rec.id ? 'not-allowed' : 'pointer',
                  }}>
                  {deleting === rec.id ? '…' : 'Delete'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
