import ProgressBar from './ProgressBar.jsx'
import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import { TIER_META } from '../data/recommendations.js'

export default function Assessment({ fnIndex, answers, setAnswers, onNext, onBack }) {
  const fn       = FUNCTIONS[fnIndex]
  const qs       = QUESTIONS[fn.key]
  const fnA      = answers[fn.key] || {}
  const answered = Object.keys(fnA).length
  const allDone  = answered === qs.length
  const step     = fnIndex + 2

  return (
    <div className="page">
      <ProgressBar
        current={step}
        total={8}
        label={`Step ${step} of 8 — ${fn.name}`}
      />

      <div className="flex-center gap-12" style={{ marginBottom: 20 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: fn.color, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', letterSpacing: 0.5 }}>{fn.key}</span>
        </div>
        <div>
          <h2 className="h2" style={{ marginBottom: 2 }}>{fn.name}</h2>
          <p className="sub" style={{ margin: 0, fontSize: 13 }}>
            Answer each question based on your organisation's current practices.
          </p>
        </div>
      </div>

      {qs.map((q, qi) => {
        const selected = fnA[q.id]
        return (
          <div key={q.id} className="card" style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--dark)', marginBottom: 16, lineHeight: 1.5 }}>
              <span style={{ color: 'var(--light)', marginRight: 8, fontSize: 11, fontWeight: 700 }}>
                Q{qi + 1}
              </span>
              {q.text}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {q.options.map(opt => {
                const tm  = TIER_META[opt.t - 1]
                const sel = selected === opt.t
                return (
                  <label
                    key={opt.t}
                    className="option-item"
                    style={{
                      borderColor: sel ? tm.border : 'var(--border)',
                      background:  sel ? tm.bg     : 'var(--card-bg)',
                    }}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={sel}
                      onChange={() =>
                        setAnswers(a => ({ ...a, [fn.key]: { ...a[fn.key], [q.id]: opt.t } }))
                      }
                      style={{ accentColor: tm.color }}
                    />
                    <div>
                      <span className="tag" style={{
                        background: sel ? tm.bg    : '#f1f5f9',
                        color:      sel ? tm.color : 'var(--light)',
                        borderColor: sel ? tm.border : 'var(--border)',
                        marginBottom: 3,
                        display: 'block',
                        width: 'fit-content',
                      }}>
                        Tier {opt.t} — {tm.label}
                      </span>
                      <span className="option-text">{opt.l}</span>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>
        )
      })}

      <div className="flex-between" style={{ marginTop: 8 }}>
        <button className="btn-outline" onClick={onBack}>← Back</button>
        <div className="flex-center gap-12">
          <span style={{ fontSize: 12, color: 'var(--light)' }}>
            {answered} / {qs.length} answered
          </span>
          <button
            className="btn"
            disabled={!allDone}
            onClick={() => allDone && onNext()}
          >
            {fnIndex === 5 ? 'View Results →' : 'Next Function →'}
          </button>
        </div>
      </div>
    </div>
  )
}
