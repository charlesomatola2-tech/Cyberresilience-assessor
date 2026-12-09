import { useState } from 'react'
import { prioritiseRisks, MAX_PRIORITY, PRIORITY_BANDS } from '../utils/prioritise.js'

export const LABEL_STYLE = {
  High:   { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
  Medium: { color: '#d97706', bg: '#fffbeb', border: '#fcd34d' },
  Low:    { color: '#2563eb', bg: '#eff6ff', border: '#93c5fd' },
}

const COLLAPSED = 6

function Pill({ label }) {
  const s = LABEL_STYLE[label]
  return (
    <span className="tag" style={{ background: s.bg, color: s.color, borderColor: s.border }}>
      {label}
    </span>
  )
}

export default function RiskPriorities({ profile, answers }) {
  const [showAll, setShowAll] = useState(false)
  const result = prioritiseRisks(answers, profile.sector)

  if (!result.supported) return null

  const shown = showAll ? result.items : result.items.slice(0, COLLAPSED)

  return (
    <div className="card">
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 6 }}>
        <div>
          <div className="section-label" style={{ marginBottom: 4 }}>Prioritised Risks</div>
          <h2 className="h2">What to fix first in {profile.sector}</h2>
        </div>
        <div className="flex-center gap-8" style={{ flexWrap: 'wrap' }}>
          {['High', 'Medium', 'Low'].map(l => (
            <span key={l} className="tag" style={{
              background: LABEL_STYLE[l].bg, color: LABEL_STYLE[l].color, borderColor: LABEL_STYLE[l].border,
            }}>
              {result.counts[l]} {l}
            </span>
          ))}
        </div>
      </div>
      <p className="sub" style={{ fontSize: 13, marginBottom: 16 }}>
        Each weak practice is ranked by its maturity gap, how much the {profile.sector} sector
        weights that area, and how critical the asset it protects is.
      </p>

      {result.items.length === 0 ? (
        <p style={{ color: 'var(--green)', fontWeight: 600, fontSize: 14, margin: 0 }}>
          Every practice is at Tier 4 (Adaptive). No prioritised risks remain.
        </p>
      ) : (
        <>
          {shown.map(it => (
            <div
              key={it.id}
              className="rec-item"
              style={{ borderColor: LABEL_STYLE[it.label].border, background: '#fff', padding: 14, marginBottom: 10 }}
            >
              <div className="flex-between" style={{ gap: 10, marginBottom: 6, alignItems: 'flex-start' }}>
                <div className="flex-center gap-8" style={{ flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--grey)', minWidth: 22 }}>#{it.rank}</span>
                  <Pill label={it.label} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--dark)' }}>
                    {it.categoryName} ({it.category})
                  </span>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: LABEL_STYLE[it.label].color, lineHeight: 1 }}>
                    {it.priorityScore}
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--light)', fontWeight: 600 }}>of {MAX_PRIORITY}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--grey)', marginBottom: 6 }}>
                {it.id} · {it.question} · Answered Tier {it.tier}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--mid)', lineHeight: 1.6 }}>{it.why}</p>
              <div style={{ fontSize: 11, color: 'var(--light)', marginTop: 6 }}>
                Gap {it.gapSeverity} × sector weight {it.sectorWeight} × asset criticality {it.assetCriticality} = {it.priorityScore}
              </div>
            </div>
          ))}

          {result.items.length > COLLAPSED && (
            <button className="btn-outline" onClick={() => setShowAll(v => !v)} style={{ marginTop: 4 }}>
              {showAll ? 'Show top risks only' : `Show all ${result.items.length} risks`}
            </button>
          )}
        </>
      )}

      <div className="cite-note">
        Priority score = maturity gap (4 minus the answered tier) × sector weight (1-3) × asset
        criticality (1-3), out of {MAX_PRIORITY}. High is {PRIORITY_BANDS.high} or more, Medium
        is {PRIORITY_BANDS.medium} to {PRIORITY_BANDS.high - 1}, Low is below {PRIORITY_BANDS.medium}.
        Sector weights and asset criticality are based on:
        <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
          {result.sources.map(s => (
            <li key={s.key}>
              <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'var(--grey)' }}>{s.ref}</a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
