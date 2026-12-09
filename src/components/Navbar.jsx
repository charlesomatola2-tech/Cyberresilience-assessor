export default function Navbar({ userEmail, onHistory, onSignOut }) {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <div>
          <div className="navbar-title">CyberResilience Assessor</div>
          <div className="navbar-sub">NIST CSF 2.0 · Financial Risk Analysis</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {userEmail && (
          <>
            <span style={{
              fontSize: 11,
              color: '#94a3b8',
              display: 'none',
              '@media (min-width: 600px)': { display: 'inline' },
            }}>
              {userEmail}
            </span>

            {onHistory && (
              <button onClick={onHistory} style={{
                padding: '6px 14px',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 7,
                color: '#e2e8f0',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}>
                My History
              </button>
            )}

            {onSignOut && (
              <button onClick={onSignOut} style={{
                padding: '6px 14px',
                background: 'rgba(239,68,68,0.15)',
                border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: 7,
                color: '#fca5a5',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}>
                Sign Out
              </button>
            )}
          </>
        )}

        {!userEmail && (
          <span className="navbar-badge">MSc Research Tool</span>
        )}
      </div>
    </nav>
  )
}
