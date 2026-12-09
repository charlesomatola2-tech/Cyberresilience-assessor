import { FUNCTIONS } from '../data/questions.js'

export default function Welcome({ onStart }) {
  return (
    <div className="page">
      <div className="welcome-hero">
        <div className="shield-wrap">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h1 className="h1" style={{ fontSize: 'clamp(22px, 5vw, 30px)', marginBottom: 10 }}>
          CyberResilience Assessor
        </h1>
        <p className="sub" style={{ maxWidth: 520, margin: '0 auto 28px' }}>
          Assess your organisation's cybersecurity maturity across the six NIST CSF 2.0 functions
          and receive a tailored financial risk profile for your sector.
        </p>
        <button className="btn" style={{ padding: '14px 36px', fontSize: 15 }} onClick={onStart}>
          Begin Assessment
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        {[
          { icon: '📋', title: '24 Questions',       sub: '4 per NIST CSF 2.0 function across all six categories' },
          { icon: '📊', title: 'Maturity Score',     sub: 'Scored against NIST Implementation Tiers 1 to 4' },
          { icon: '💰', title: 'Financial Risk Report', sub: 'Sector-specific breach costs, fines, and recovery data' },
        ].map((f, i) => (
          <div key={i} className="card" style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>{f.icon}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--navy)', marginBottom: 5 }}>{f.title}</div>
            <div style={{ fontSize: 12, color: 'var(--grey)', lineHeight: 1.5 }}>{f.sub}</div>
          </div>
        ))}
      </div>

      <div className="card card-muted">
        <div className="section-label">NIST CSF 2.0 Functions Assessed</div>
        <div className="grid-3" style={{ marginBottom: 14 }}>
          {FUNCTIONS.map(fn => (
            <div key={fn.key} className="flex-center gap-10"
              style={{ padding: '10px 14px', background: '#fff', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: fn.color, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--dark)' }}>{fn.name}</div>
                <div style={{ fontSize: 10, color: 'var(--light)', fontWeight: 600 }}>{fn.key}</div>
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 11, color: 'var(--light)', margin: 0 }}>
          Framework: NIST Cybersecurity Framework 2.0 (National Institute of Standards and Technology, 2024)
        </p>
      </div>
    </div>
  )
}
