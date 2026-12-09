import ProgressBar from './ProgressBar.jsx'

const SECTORS = ['Finance', 'Healthcare', 'Retail', 'Technology', 'Telecommunications']
const SIZES   = [
  'Small (under 50 employees)',
  'Medium (50 to 250 employees)',
  'Large (over 250 employees)',
]

export default function Profile({ profile, setProfile, onNext, onBack }) {
  const valid = profile.orgName.trim() && profile.sector && profile.size

  return (
    <div className="page">
      <ProgressBar current={1} total={8} label="Step 1 of 8 — Organisation Profile" />

      <div className="card">
        <h2 className="h2" style={{ marginBottom: 4 }}>Organisation Profile</h2>
        <p className="sub" style={{ marginBottom: 22 }}>
          This information contextualises your financial risk report and
          is saved with your assessment in your account.
        </p>

        <div style={{ marginBottom: 18 }}>
          <label className="label">Organisation Name</label>
          <input
            className="input"
            placeholder="e.g. Acme Financial Services"
            value={profile.orgName}
            onChange={e => setProfile(p => ({ ...p, orgName: e.target.value }))}
          />
        </div>

        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div>
            <label className="label">Industry Sector</label>
            <select
              className="input"
              value={profile.sector}
              onChange={e => setProfile(p => ({ ...p, sector: e.target.value }))}
            >
              <option value="">Select sector</option>
              {SECTORS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Organisation Size</label>
            <select
              className="input"
              value={profile.size}
              onChange={e => setProfile(p => ({ ...p, size: e.target.value }))}
            >
              <option value="">Select size</option>
              {SIZES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="flex-between">
          <button className="btn-outline" onClick={onBack}>← Back</button>
          <button
            className="btn"
            disabled={!valid}
            onClick={() => valid && onNext()}
          >
            Continue →
          </button>
        </div>
      </div>

      <div className="card card-muted" style={{ padding: '14px 20px' }}>
        <p style={{ fontSize: 12, color: 'var(--light)', margin: 0 }}>
          <strong style={{ color: 'var(--grey)' }}>Privacy:</strong> Scores are calculated in your
          browser. Your profile and answers are saved to your account in a Supabase database
          so you can reopen them under My History, where you can also delete them.
        </p>
      </div>
    </div>
  )
}
