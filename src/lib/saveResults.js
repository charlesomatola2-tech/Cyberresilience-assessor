import { getOverallTier } from '../utils/scoring.js'
import { prioritiseRisks } from '../utils/prioritise.js'
import { assessReadiness } from '../utils/readiness.js'
import { simulate } from '../utils/simulator.js'

export const MODEL_VERSION = '2026.12-ds2'

// Builds the snapshot columns and child rows saved with an assessment
export function buildDecisionSupportRecords(assessmentId, profile, answers) {
  const risks = prioritiseRisks(answers, profile.sector)
  const readiness = assessReadiness(answers, profile.sector)
  const priorityOf = Object.fromEntries(readiness.plan.map(p => [p.id, p.priority]))

  const assessment = {
    overall_tier: getOverallTier(answers).label,
    model_version: MODEL_VERSION,
    risk_summary: {
      supported: risks.supported,
      counts: risks.counts,
      top: risks.items.slice(0, 5).map(it => ({
        question_id: it.id, category: it.category, label: it.label, score: it.priorityScore,
      })),
    },
    readiness_summary: readiness.regulations.map(r => ({
      regulation_id: r.id, percent: r.percent, rating: r.rating, critical_gaps: r.criticalGapCount,
    })),
  }

  const riskRows = risks.items.map(it => ({
    assessment_id: assessmentId,
    rank: it.rank,
    question_id: it.id,
    csf_category: it.category,
    priority_label: it.label,
    priority_score: it.priorityScore,
    gap_severity: it.gapSeverity,
    sector_weight: it.sectorWeight,
    asset_criticality: it.assetCriticality,
    asset_id: it.assetId,
  }))

  const readinessRows = readiness.regulations.map(r => ({
    assessment_id: assessmentId,
    regulation_id: r.id,
    readiness_pct: r.percent,
    rating: r.rating,
    priority: priorityOf[r.id],
    gap_count: r.gapCount,
    critical_gap_count: r.criticalGapCount,
  }))

  const sim = simulate({ sector: profile.sector, size: profile.size, answers })
  const simulationRow = sim.supported ? {
    assessment_id: assessmentId,
    model_version: MODEL_VERSION,
    inputs: { scenario: sim.scenario, size: sim.size, tiers: sim.tiers, ...Object.fromEntries(Object.entries(sim.inputs).filter(([k]) => k !== 'provenance')) },
    results: { current: sim.current, warnings: sim.warnings },
  } : null

  return { assessment, riskRows, readinessRows, simulationRow }
}

// Saves the snapshot and child rows; failures are reported, never thrown, so the core save is unaffected
export async function saveDecisionSupport(client, assessmentId, profile, answers) {
  const rec = buildDecisionSupportRecords(assessmentId, profile, answers)
  const steps = [
    ['assessments', () => client.from('assessments').update(rec.assessment).eq('id', assessmentId)],
    ['assessment_risks', () => (rec.riskRows.length ? client.from('assessment_risks').insert(rec.riskRows) : { error: null })],
    ['assessment_readiness', () => (rec.readinessRows.length ? client.from('assessment_readiness').insert(rec.readinessRows) : { error: null })],
    ['assessment_simulations', () => (rec.simulationRow ? client.from('assessment_simulations').insert(rec.simulationRow) : { error: null })],
  ]
  for (const [table, run] of steps) {
    try {
      const { error } = await run()
      if (error) return { ok: false, table, error: error.message || String(error) }
    } catch (e) {
      return { ok: false, table, error: e.message || String(e) }
    }
  }
  return { ok: true }
}
