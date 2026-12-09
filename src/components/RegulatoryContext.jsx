import { useState } from 'react'
import { DISCLAIMER } from '../data/regulatoryMappings.js'
import { REGULATORY_MAP, OUT_OF_SCOPE, GAP_THRESHOLD } from '../data/regulatoryContext.js'

// ── Helpers ───────────────────────────────────────────────────────────────────

const FUNCTION_COLORS = {
  GV: '#1a3a5c',
  ID: '#2563eb',
  PR: '#7c3aed',
  DE: '#0891b2',
  RS: '#d97706',
  RC: '#16a34a',
}

const FUNCTION_NAMES = {
  GV: 'Govern',
  ID: 'Identify',
  PR: 'Protect',
  DE: 'Detect',
  RS: 'Respond',
  RC: 'Recover',
}

// ── ComplianceRow ─────────────────────────────────────────────────────────────

function ComplianceRow({ fnKey, score, requirement }) {
  const isGap      = score !== null && score <= GAP_THRESHOLD
  const isAligned  = score !== null && score > GAP_THRESHOLD
  const isNA       = score === null
  const color      = FUNCTION_COLORS[fnKey]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '96px 1fr 90px',
      gap: 12,
      padding: '11px 14px',
      borderBottom: '1px solid var(--border)',
      alignItems: 'start',
    }}>
      {/* Function badge + score */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
        <div style={{
          background: color,
          color: '#fff',
          fontSize: 9,
          fontWeight: 800,
          padding: '3px 7px',
          borderRadius: 5,
          letterSpacing: 0.5,
          flexShrink: 0,
        }}>
          {fnKey}
        </div>
        {score !== null && (
          <span style={{
            fontSize: 11,
            fontWeight: 700,
            color: isGap ? 'var(--red)' : 'var(--green)',
          }}>
            T{score}
          </span>
        )}
      </div>

      {/* Requirement text */}
      <div style={{ fontSize: 12, color: 'var(--mid)', lineHeight: 1.55 }}>
        {requirement || (
          <span style={{ color: 'var(--light)', fontStyle: 'italic' }}>
            No specific mapping for this function
          </span>
        )}
      </div>

      {/* Status badge */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
        {isNA ? (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '3px 9px',
            borderRadius: 20, letterSpacing: 0.4,
            background: '#f1f5f9', color: 'var(--light)',
            border: '1px solid var(--border)',
          }}>N/A</span>
        ) : isGap ? (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '3px 9px',
            borderRadius: 20, letterSpacing: 0.4,
            background: '#fef2f2', color: 'var(--red)',
            border: '1px solid #fca5a5',
          }}>⚠ Gap</span>
        ) : (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '3px 9px',
            borderRadius: 20, letterSpacing: 0.4,
            background: '#f0fdf4', color: 'var(--green)',
            border: '1px solid #86efac',
          }}>✓ Aligned</span>
        )}
      </div>
    </div>
  )
}

// ── StandardCard ──────────────────────────────────────────────────────────────

function StandardCard({ standard, scoreMap }) {
  const [open, setOpen] = useState(false)

  // Count gaps for this standard
  const functionKeys = ['GV', 'ID', 'PR', 'DE', 'RS', 'RC']
  const gapCount = functionKeys.filter(k => {
    const score = scoreMap[k]
    return score !== null && score !== undefined && score <= GAP_THRESHOLD
  }).length

  return (
    <div style={{
      border: `1.5px solid ${gapCount > 0 ? '#fca5a5' : 'var(--border)'}`,
      borderRadius: 10,
      marginBottom: 12,
      overflow: 'hidden',
      background: gapCount > 0 ? '#fffbfb' : 'var(--white)',
    }}>
      {/* Header (always visible) */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '14px 16px',
          textAlign: 'left',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
        }}
      >
        {/* Expand chevron */}
        <div style={{
          color: 'var(--light)',
          fontSize: 13,
          marginTop: 2,
          flexShrink: 0,
          transform: open ? 'rotate(90deg)' : 'none',
          transition: 'transform 0.2s',
        }}>▶</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--dark)' }}>
              {standard.name}
            </span>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '2px 8px',
              borderRadius: 20, letterSpacing: 0.4,
              background: standard.badgeColor + '18',
              color: standard.badgeColor,
              border: `1px solid ${standard.badgeColor}40`,
            }}>
              {standard.badge}
            </span>
            {gapCount > 0 && (
              <span style={{
                fontSize: 10, fontWeight: 700, padding: '2px 8px',
                borderRadius: 20, letterSpacing: 0.4,
                background: '#fef2f2', color: 'var(--red)',
                border: '1px solid #fca5a5',
              }}>
                {gapCount} function{gapCount !== 1 ? 's' : ''} at risk
              </span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--grey)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--mid)' }}>Scope: </strong>{standard.scope}
          </div>
        </div>
      </button>

      {/* Expanded body */}
      {open && (
        <div style={{ borderTop: '1px solid var(--border)' }}>
          <div style={{
            padding: '12px 16px',
            background: 'var(--card-bg)',
            fontSize: 12,
            color: 'var(--grey)',
            lineHeight: 1.6,
          }}>
            {standard.description}
          </div>

          {/* Column headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '96px 1fr 90px',
            gap: 12,
            padding: '8px 14px',
            background: '#f8fafc',
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--light)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Function
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--light)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Requirement
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--light)', textTransform: 'uppercase', letterSpacing: 0.8, textAlign: 'right' }}>
              Status
            </div>
          </div>

          {/* One row per NIST function */}
          {functionKeys.map(fnKey => (
            <ComplianceRow
              key={fnKey}
              fnKey={fnKey}
              score={scoreMap[fnKey] ?? null}
              requirement={standard.functions[fnKey] || ''}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── RegulatoryContext (main export) ───────────────────────────────────────────

export default function RegulatoryContext({ profile, scores }) {
  const sectorData = REGULATORY_MAP[profile.sector]

  // Build a map of { GV: score, ID: score, ... } from the scores array
  const scoreMap = {}
  scores.forEach(s => {
    scoreMap[s.key] = s.rounded
  })

  // Total gap count across all standards for this sector
  const totalGaps = sectorData
    ? scores.filter(s => s.rounded <= GAP_THRESHOLD).length
    : 0

  if (!sectorData) {
    return (
      <div className="card">
        <div className="section-label">Regulatory Context</div>
        <p className="sub" style={{ fontSize: 13 }}>
          No regulatory mapping is currently available for the <strong>{profile.sector}</strong> sector.
          Refer to applicable national and industry-specific standards for compliance requirements.
        </p>
      </div>
    )
  }

  return (
    <div className="card">
      {/* ── Panel header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <div className="section-label">Regulatory Context</div>
          <h2 className="h2" style={{ marginBottom: 4 }}>
            {profile.sector} Compliance Mapping
          </h2>
          <p className="sub" style={{ fontSize: 12 }}>
            NIST CSF 2.0 function scores mapped to applicable regulatory standards.
            Click any standard to expand the detailed requirement view.
          </p>
        </div>
        {totalGaps > 0 && (
          <div style={{
            background: '#fef2f2',
            border: '1.5px solid #fca5a5',
            borderRadius: 10,
            padding: '12px 18px',
            textAlign: 'center',
            flexShrink: 0,
          }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--red)', lineHeight: 1 }}>
              {totalGaps}
            </div>
            <div style={{ fontSize: 10, color: 'var(--red)', fontWeight: 700, marginTop: 3 }}>
              Function{totalGaps !== 1 ? 's' : ''} at Risk
            </div>
            <div style={{ fontSize: 10, color: 'var(--light)', marginTop: 2 }}>
              Tier ≤ 2 detected
            </div>
          </div>
        )}
        {totalGaps === 0 && (
          <div style={{
            background: '#f0fdf4',
            border: '1.5px solid #86efac',
            borderRadius: 10,
            padding: '12px 18px',
            textAlign: 'center',
            flexShrink: 0,
          }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--green)', lineHeight: 1 }}>
              ✓ All Clear
            </div>
            <div style={{ fontSize: 10, color: 'var(--green)', fontWeight: 700, marginTop: 4 }}>
              No Tier ≤ 2 functions
            </div>
          </div>
        )}
      </div>

      {/* Gap explanation note */}
      {totalGaps > 0 && (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: 8,
          padding: '10px 14px',
          marginBottom: 16,
          fontSize: 12,
          color: '#92400e',
          lineHeight: 1.6,
        }}>
          <strong>⚠ Gap assessment:</strong> Functions scoring at Tier 2 (Risk-Informed) or below may
          indicate areas where regulatory obligations are not yet adequately addressed. {DISCLAIMER}
        </div>
      )}

      {/* Standard cards */}
      {sectorData.standards.map(standard => (
        <StandardCard
          key={standard.id}
          standard={standard}
          scoreMap={scoreMap}
        />
      ))}

      {/* Out-of-scope note */}
      <div style={{
        marginTop: 16,
        padding: '12px 16px',
        background: 'var(--card-bg)',
        border: '1px dashed var(--border)',
        borderRadius: 8,
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--light)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
          Out of Scope — Roadmap
        </div>
        {OUT_OF_SCOPE.map(item => (
          <div key={item.sector} style={{ marginBottom: 6, fontSize: 12, color: 'var(--grey)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--mid)' }}>{item.sector} ({item.standard}):</strong>{' '}
            {item.reason}{' '}
            <em style={{ color: 'var(--light)' }}>{item.roadmap}</em>
          </div>
        ))}
      </div>

      {/* Citation note */}
      <div className="cite-note" style={{ marginTop: 14 }}>
        Regulatory mappings are indicative only and based on publicly available standard documentation.
        Sources: NIST CSF 2.0 (2024); ISO/IEC 27001:2022; DORA Regulation (EU) 2022/2554;
        NIS2 Directive (EU) 2022/2555; NCSC CAF v3.1 (2021); PCI-DSS v4.0 (PCI SSC, 2022);
        FCA PS21/3 (FCA, 2021); HIPAA Security Rule, 45 CFR Part 164; SOC 2 TSC (AICPA, 2022);
        UK GDPR / Data Protection Act 2018. Not legal advice. Engage a qualified compliance
        professional for formal regulatory assessments.
      </div>
    </div>
  )
}
