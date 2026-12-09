import { useState } from 'react'
import { assessReadiness, READINESS_CAP, RAG_THRESHOLDS } from '../utils/readiness.js'

export const RAG_STYLE = {
  green: { color: '#16a34a', bg: '#f0fdf4', border: '#86efac' },
  amber: { color: '#d97706', bg: '#fffbeb', border: '#fcd34d' },
  red:   { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
}

function Tag({ children, style }) {
  return <span className="tag" style={style}>{children}</span>
}

function RegulationCard({ reg, priority, open, onToggle }) {
  const rag = RAG_STYLE[reg.rating]
  return (
    <div className="rec-item" style={{ borderColor: rag.border, background: '#fff', padding: 16 }}>
      <div className="flex-between" style={{ gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div>
          <div className="flex-center gap-8" style={{ flexWrap: 'wrap', marginBottom: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--grey)' }}>#{priority}</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--dark)' }}>{reg.name}</span>
            <Tag style={{ background: rag.bg, color: rag.color, borderColor: rag.border }}>{reg.ratingLabel}</Tag>
            <Tag style={{ background: 'var(--card-bg)', color: 'var(--grey)', borderColor: 'var(--border)' }}>
              {reg.applies === 'likely' ? 'Likely to apply' : 'Applies only if in scope'}
            </Tag>
          </div>
          <div style={{ fontSize: 12, color: 'var(--grey)' }}>{reg.scope}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: rag.color, lineHeight: 1 }}>{reg.percent}%</div>
          <div style={{ fontSize: 9, color: 'var(--light)', fontWeight: 600 }}>indicative readiness</div>
        </div>
      </div>

      <div className="fn-bar-track" style={{ marginTop: 10 }}>
        <div className="fn-bar-fill" style={{ width: `${reg.percent}%`, background: rag.color }} />
      </div>
      <div style={{ fontSize: 12, color: 'var(--mid)', marginBottom: 8 }}>
        {reg.ratingSummary}. Based on {reg.coverage.questions} answers covering {reg.coverage.clausesTested} clauses;
        {' '}{reg.gapCount} gap{reg.gapCount === 1 ? '' : 's'}, {reg.criticalGapCount} critical.
      </div>

      <button className="btn-outline" onClick={onToggle} style={{ padding: '6px 14px', fontSize: 12 }}>
        {open ? 'Hide gaps and evidence' : 'Show gaps, evidence and next steps'}
      </button>

      {open && (
        <div style={{ marginTop: 14 }}>
          <div className="fin-item-label">Top gaps</div>
          {reg.gaps.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--mid)', margin: '0 0 12px' }}>
              No practice is at Tier 2 or below for this regulation. The assessor will still need the evidence listed.
            </p>
          ) : (
            <ul style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, color: 'var(--mid)', lineHeight: 1.6 }}>
              {reg.gaps.map(g => (
                <li key={g.id + g.clauses[0].ref} style={{ marginBottom: 6 }}>
                  {g.critical && <strong style={{ color: '#dc2626' }}>Critical · </strong>}
                  {g.clauses.map((c, i) => (
                    <span key={c.ref}>
                      {i > 0 && '; '}
                      <a href={c.url} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', fontWeight: 600 }}>{c.ref}</a>
                      {' '}{c.title}
                    </span>
                  ))}
                  <div style={{ fontSize: 12, color: 'var(--grey)' }}>
                    {g.id} · {g.question} · Answered Tier {g.tier}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="fin-item-label">Evidence a qualified assessor will ask for</div>
          <ul style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, color: 'var(--mid)', lineHeight: 1.6 }}>
            {reg.evidence.map(e => <li key={e}>{e}</li>)}
          </ul>

          <div className="fin-item-label">Next steps, in order</div>
          <ol style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, color: 'var(--mid)', lineHeight: 1.6 }}>
            {reg.nextSteps.map(s => <li key={s}>{s}</li>)}
          </ol>

          <div className="fin-item" style={{ fontSize: 12 }}>
            <div className="fin-item-label">Who to engage</div>
            <div style={{ color: 'var(--dark)', fontWeight: 600, marginBottom: 4 }}>{reg.assessor}</div>
            <div style={{ color: 'var(--grey)' }}>{reg.assessorWhy}</div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--light)', marginTop: 8 }}>
            Source: <a href={reg.source.url} target="_blank" rel="noreferrer" style={{ color: 'var(--grey)' }}>{reg.source.ref}</a>
          </div>
        </div>
      )}
    </div>
  )
}

export default function RegulatoryReadiness({ profile, answers }) {
  const result = assessReadiness(answers, profile.sector)
  const [openId, setOpenId] = useState(result.plan[0]?.id ?? null)

  if (!result.supported) return null

  const byId = Object.fromEntries(result.regulations.map(r => [r.id, r]))

  return (
    <div className="card">
      <div className="section-label" style={{ marginBottom: 4 }}>Regulatory Readiness</div>
      <h2 className="h2" style={{ marginBottom: 10 }}>Preparing for formal assessment in {profile.sector}</h2>

      <div style={{
        background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8,
        padding: '10px 14px', marginBottom: 16, fontSize: 12, color: '#92400e', lineHeight: 1.6,
      }}>
        <strong>Important:</strong> {result.disclaimer}
      </div>

      <div className="fin-item-label">Suggested order</div>
      <ol style={{ margin: '0 0 16px', paddingLeft: 18, fontSize: 13, color: 'var(--mid)', lineHeight: 1.6 }}>
        {result.plan.map(p => (
          <li key={p.id}><strong style={{ color: 'var(--dark)' }}>{p.name}</strong>: {p.reason}</li>
        ))}
      </ol>

      {result.plan.map(p => (
        <RegulationCard
          key={p.id}
          reg={byId[p.id]}
          priority={p.priority}
          open={openId === p.id}
          onToggle={() => setOpenId(id => (id === p.id ? null : p.id))}
        />
      ))}

      <div className="cite-note">
        Readiness = evidence-weighted average of the answers mapped to each regulation (Tier 1 = 0%,
        Tier 2 = 35%, Tier 3 = 75%, Tier 4 = full evidence of the clause), capped at {READINESS_CAP}% because
        a self-assessment cannot verify evidence. Green is {RAG_THRESHOLDS.green}% or more with no critical
        gap, amber is {RAG_THRESHOLDS.amber}% or more, red is below {RAG_THRESHOLDS.amber}%. Critical clauses
        carry statutory deadlines or mandatory plans. Clause links go to the official text.
      </div>
    </div>
  )
}
