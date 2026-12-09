import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Cell, Tooltip,
} from 'recharts'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import { saveDecisionSupport } from '../lib/saveResults.js'
import { getAllScores, getTotalScore, getOverallTier } from '../utils/scoring.js'
import { generatePDFReport } from '../utils/pdfReport.js'
import { FINANCIAL_DATA } from '../data/financial.js'
import { RECOMMENDATIONS, TIER_META } from '../data/recommendations.js'
import RegulatoryContext from './RegulatoryContext.jsx'
import RiskPriorities from './RiskPriorities.jsx'
import RegulatoryReadiness from './RegulatoryReadiness.jsx'
import ExecutiveBriefing from './ExecutiveBriefing.jsx'
import CostSimulator from './CostSimulator.jsx'

function TierTag({ tier }) {
  return (
    <span className="tag" style={{
      background: tier.bg,
      color:      tier.color,
      borderColor: tier.border,
    }}>
      Tier {tier.t} — {tier.label}
    </span>
  )
}

export default function Results({ profile, answers, onRestart, userId, alreadySaved = false }) {
  const scores   = getAllScores(answers)
  const total    = getTotalScore(answers)
  const overall  = getOverallTier(answers)
  const fin      = FINANCIAL_DATA[profile.sector] || {}
  const needsWork = scores.filter(s => s.rounded < 3)

  const [saved, setSaved] = useState(false)
  const [briefing, setBriefing] = useState(null)
  const [simulation, setSimulation] = useState(null)

  // Saves only new assessments; reopened ones are already stored
  useEffect(() => {
    if (!userId || saved || alreadySaved) return
    const saveAssessment = async () => {
      const { data, error } = await supabase.from('assessments').insert({
        user_id:     userId,
        org_name:    profile.orgName,
        sector:      profile.sector,
        size:        profile.size,
        answers:     answers,
        total_score: total,
      }).select('id').single()
      if (error) return
      setSaved(true)
      const extra = await saveDecisionSupport(supabase, data.id, profile, answers)
      if (!extra.ok) console.warn(`Decision-support results not saved (${extra.table}): ${extra.error}`)
    }
    saveAssessment()
  }, [userId])


  const radarData = scores.map(s => ({
    subject: s.name,
    score:   s.score,
    fullMark: 4,
  }))

  const barData = scores.map(s => ({
    name:  s.key,
    score: s.rounded,
    color: s.tier.color,
  }))

  const handlePDF = () => generatePDFReport(profile, answers, { briefing, simulation })

  return (
    <div className="page">
      {/* ── HEADER ────────────────────────────────── */}
      <div className="results-header">
        <div className="results-top flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 10, color: '#93c5fd', fontWeight: 700, letterSpacing: 1, marginBottom: 6 }}>
              ASSESSMENT COMPLETE
            </div>
            <h2 style={{ color: '#fff', fontSize: 'clamp(17px, 3vw, 22px)', marginBottom: 3 }}>
              {profile.orgName}
            </h2>
            <p style={{ fontSize: 12, color: '#93c5fd', margin: 0 }}>
              {profile.sector} · {profile.size}
            </p>
          </div>
          <div className="results-score" style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 42, fontWeight: 800, color: '#fff', lineHeight: 1 }}>
              {total}
              <span style={{ fontSize: 18, color: '#93c5fd', fontWeight: 400 }}>/24</span>
            </div>
            <div style={{ fontSize: 12, color: '#93c5fd', marginTop: 3 }}>Overall Maturity Score</div>
            <div style={{ marginTop: 8 }}>
              <span className="tag" style={{
                background: overall.bg,
                color:      overall.color,
                borderColor: overall.border,
                fontSize: 11,
                padding: '4px 14px',
              }}>
                {overall.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── EXECUTIVE BRIEFING ────────────────────── */}
      <ExecutiveBriefing profile={profile} answers={answers} simulation={simulation} result={briefing} onResult={setBriefing} />

      {/* ── CHARTS ────────────────────────────────── */}
      <div className="chart-grid">
        <div className="card">
          <div className="section-label">Maturity Radar</div>
          <ResponsiveContainer width="100%" height={230}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fontSize: 11, fill: 'var(--grey)', fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 4]}
                tick={{ fontSize: 9, fill: 'var(--light)' }}
                tickCount={5}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="var(--blue)"
                fill="var(--blue)"
                fillOpacity={0.15}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-label">Score by Function</div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={barData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fontWeight: 700, fill: 'var(--grey)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 4]}
                ticks={[1, 2, 3, 4]}
                tick={{ fontSize: 10, fill: 'var(--light)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={v => [`Tier ${v}`, 'Score']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }}
              />
              <Bar dataKey="score" radius={[5, 5, 0, 0]}>
                {barData.map((e, i) => (
                  <Cell key={i} fill={e.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex-center gap-8" style={{ flexWrap: 'wrap', marginTop: 8 }}>
            {TIER_META.map(tm => (
              <div key={tm.t} className="flex-center gap-8" style={{ fontSize: 10, color: 'var(--grey)' }}>
                <div style={{ width: 9, height: 9, borderRadius: 2, background: tm.color }} />
                T{tm.t} {tm.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── FUNCTION BREAKDOWN ────────────────────── */}
      <div className="card">
        <div className="section-label">Function Breakdown</div>
        <div className="grid-3">
          {scores.map(s => (
            <div
              key={s.key}
              className="fn-card"
              style={{
                borderColor: s.rounded >= 3 ? s.tier.border : 'var(--border)',
                background:  s.rounded >= 3 ? s.tier.bg     : 'var(--card-bg)',
              }}
            >
              <div className="flex-between" style={{ marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: s.color, letterSpacing: 0.8, marginBottom: 2 }}>
                    {s.key}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--dark)' }}>
                    {s.name}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: s.tier.color }}>
                    {s.rounded}
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--light)', fontWeight: 600 }}>of 4</div>
                </div>
              </div>
              <div className="fn-bar-track">
                <div
                  className="fn-bar-fill"
                  style={{ width: `${(s.rounded / 4) * 100}%`, background: s.tier.color }}
                />
              </div>
              <TierTag tier={s.tier} />
            </div>
          ))}
        </div>
      </div>

      {/* ── PRIORITISED RISKS ─────────────────────── */}
      <RiskPriorities profile={profile} answers={answers} />

      {/* ── FINANCIAL RISK ────────────────────────── */}
      {fin.avgBreachCost && (
        <div className="card">
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
            <div>
              <div className="section-label">Financial Risk Profile</div>
              <h2 className="h2" style={{ marginBottom: 2 }}>{profile.sector} Sector</h2>
            </div>
            <div style={{
              background: '#fef2f2',
              border: '1.5px solid #fca5a5',
              borderRadius: 10,
              padding: '12px 22px',
              textAlign: 'center',
              flexShrink: 0,
            }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--red)', lineHeight: 1 }}>
                {fin.avgBreachCost}
              </div>
              <div style={{ fontSize: 10, color: 'var(--red)', fontWeight: 700, marginTop: 3 }}>
                Avg. Breach Cost
              </div>
            </div>
          </div>

          <div className="grid-2-fin">
            {[
              { l: 'Avg. Time to Identify (all sectors)', v: `${fin.avgDetectionDays} days`, i: '🕐' },
              { l: 'Regulatory Fine Range', v: fin.regulatoryFineRange,        i: '⚖️' },
              { l: 'Common Attack Vectors', v: fin.commonAttackVectors,        i: '🎯' },
              { l: 'Typical Recovery Time', v: fin.typicalRecoveryTime,        i: '📅' },
            ].map((item, i) => (
              <div key={i} className="fin-item">
                <div className="fin-item-label">{item.i} {item.l}</div>
                <div className="fin-item-value">{item.v}</div>
              </div>
            ))}
          </div>

          {/* Case study breaches in this sector, with their retrospective scores */}
          {fin.notableIncidents?.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div className="section-label">Breach Case Studies in This Sector</div>
              {fin.notableIncidents.map((inc, i) => (
                <div key={i} className="fin-item" style={{ marginBottom: 8 }}>
                  <div className="fin-item-label">
                    {inc.org} ({inc.year}): {inc.cost}
                  </div>
                  <div className="fin-item-value" style={{ fontSize: 13 }}>
                    {inc.impact}. Retrospective NIST CSF 2.0 score {inc.score}/24 ({inc.tier}).
                    {' '}Your score: {total}/24.
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="cite-note">
            Source: IBM Security Cost of a Data Breach Report (2024); Verizon Data Breach
            Investigations Report (2025); ENISA Threat Landscape (2024). Figures represent
            sector averages and may vary by organisation size and jurisdiction.
          </div>
        </div>
      )}

      {/* ── BREACH COST SIMULATOR ─────────────────── */}
      <CostSimulator profile={profile} answers={answers} onResult={setSimulation} />

      {/* ── REGULATORY READINESS ──────────────────── */}
      <RegulatoryReadiness profile={profile} answers={answers} />

      {/* ── REGULATORY CONTEXT ───────────────────────────────── */}
      <RegulatoryContext profile={profile} scores={scores} />

      {/* ── RECOMMENDATIONS ───────────────────────── */}
      <div className="card">
        <div className="section-label">
          {needsWork.length > 0 ? 'Priority Recommendations' : 'Assessment Summary'}
        </div>

        {needsWork.length === 0 ? (
          <p style={{ color: 'var(--green)', fontWeight: 600, fontSize: 14 }}>
            All functions are performing at Tier 3 or above. Your organisation demonstrates
            a strong, repeatable cybersecurity maturity posture.
          </p>
        ) : (
          <>
            <p className="sub" style={{ marginBottom: 18, fontSize: 13 }}>
              Functions scoring below Tier 3 (Repeatable) require priority attention.
            </p>
            {needsWork.map(s => {
              const rec = RECOMMENDATIONS[s.key]?.[Math.min(s.rounded, 2)] || ''
              return (
                <div
                  key={s.key}
                  className="rec-item"
                  style={{ borderColor: s.tier.border, background: s.tier.bg }}
                >
                  <div className="flex-center gap-10" style={{ marginBottom: 10 }}>
                    <div style={{
                      width: 32, height: 32,
                      background: s.color,
                      borderRadius: 8,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <span style={{ fontSize: 9, fontWeight: 800, color: '#fff' }}>{s.key}</span>
                    </div>
                    <div className="flex-center gap-8" style={{ flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--dark)' }}>{s.name}</span>
                      <TierTag tier={s.tier} />
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--mid)', lineHeight: 1.7 }}>
                    {rec}
                  </p>
                </div>
              )
            })}
          </>
        )}
      </div>

      {/* ── ACTIONS ───────────────────────────────── */}
      {saved && (
        <div style={{
          background: 'rgba(34,197,94,0.1)',
          border: '1px solid rgba(34,197,94,0.25)',
          borderRadius: 10,
          padding: '10px 18px',
          color: '#86efac',
          fontSize: 13,
          marginBottom: 16,
          textAlign: 'center',
        }}>
          ✓ Assessment saved to your account — view it anytime under My History
        </div>
      )}
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
        <button className="btn-outline" onClick={onRestart}>New Assessment</button>
        <button className="btn-green" onClick={handlePDF}>
          ↓ Download PDF Report
        </button>
      </div>

      <p style={{ marginTop: 24, fontSize: 11, color: 'var(--light)', textAlign: 'center' }}>
        NIST Cybersecurity Framework 2.0 (NIST, 2024) · MSc Management of Business Information Technology
        · University of Greenwich · 2025/2026
      </p>
    </div>
  )
}
