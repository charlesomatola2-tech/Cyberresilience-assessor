export default function ProgressBar({ current, total, label }) {
  const pct = Math.round((current / total) * 100)
  return (
    <div className="progress-wrap">
      <div className="progress-top">
        <span>{label}</span>
        <span style={{ color: 'var(--light)' }}>{current} of {total}</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
