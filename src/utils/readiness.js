import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import {
  REGULATIONS, SECTOR_REGULATIONS, QUESTION_MAPPINGS, QUESTION_EVIDENCE, DISCLAIMER,
} from '../data/regulatoryMappings.js'

// Self-assessment cannot verify evidence, so readiness never reaches 100%
export const READINESS_CAP = 90
export const RAG_THRESHOLDS = { green: 75, amber: 50 }
export const GAP_TIER = 2
export const MAX_GAPS = 5

export const RATING_META = {
  green: { label: 'Good foundations', summary: 'Good foundations to prepare for a formal assessment' },
  amber: { label: 'Partially ready', summary: 'Partially ready: close the gaps below before a formal assessment' },
  red:   { label: 'Not ready', summary: 'Not ready: significant gaps to close before a formal assessment' },
}

const RATING_ORDER = { red: 0, amber: 1, green: 2 }
const APPLIES_ORDER = { likely: 0, conditional: 1 }

// Share of a clause evidenced at each tier; Tier 3 (documented, repeatable) is what assessors test for
export const EVIDENCE_SCORE = { 1: 0, 2: 0.35, 3: 0.75, 4: 1 }

export function evidenceScore(tier) {
  return EVIDENCE_SCORE[tier] ?? 0
}

function lcFirst(text) {
  return /^[A-Z]([a-z]|\s)/.test(text) ? text[0].toLowerCase() + text.slice(1) : text
}

export function ratingFor(percent, hasCriticalGap) {
  if (percent >= RAG_THRESHOLDS.green) return hasCriticalGap ? 'amber' : 'green'
  if (percent >= RAG_THRESHOLDS.amber) return 'amber'
  return 'red'
}

function clauseRefs(regId, clauses) {
  const reg = REGULATIONS[regId]
  return clauses.map(c => ({ ref: c, title: reg.clauses[c].title, url: reg.clauses[c].url }))
}

function itemsFor(regId, answers) {
  const items = []
  let order = 0
  for (const fn of FUNCTIONS) {
    for (const q of QUESTIONS[fn.key]) {
      const idx = order++
      const tier = answers?.[fn.key]?.[q.id]
      if (!tier) continue
      for (const map of QUESTION_MAPPINGS[q.id] || []) {
        if (map.reg !== regId) continue
        items.push({
          id: q.id, fn: fn.key, question: q.text, tier,
          strength: map.strength, critical: map.critical,
          clauses: clauseRefs(regId, map.clauses),
          score: evidenceScore(tier), order: idx,
        })
      }
    }
  }
  return items
}

function nextStepsFor(reg, criticalGaps, gaps) {
  const steps = []
  if (reg.applies === 'conditional') {
    steps.push(`Confirm whether ${reg.name} applies to you and to which systems (scope: ${lcFirst(reg.scope)}).`)
  }
  if (criticalGaps.length) {
    const refs = [...new Set(criticalGaps.flatMap(g => g.clauses.map(c => c.ref)))].join(', ')
    steps.push(`Fix the critical gaps first, because they carry deadlines or mandatory plans: ${refs}.`)
  }
  if (gaps.length) {
    steps.push('Close the remaining gaps and collect the evidence listed, so the assessor can verify each one.')
  }
  steps.push(`Engage ${lcFirst(reg.assessor)}.`)
  return steps
}

export function assessRegulation(regId, answers) {
  const reg = REGULATIONS[regId]
  const items = itemsFor(regId, answers)
  const weightSum = items.reduce((s, it) => s + it.strength, 0)
  const raw = weightSum ? items.reduce((s, it) => s + it.strength * it.score, 0) / weightSum : 0
  const percent = Math.min(Math.round(raw * 100), READINESS_CAP)

  const weak = items.filter(it => it.tier <= GAP_TIER)
  const criticalGaps = weak.filter(it => it.critical)
  const rating = ratingFor(percent, criticalGaps.length > 0)

  const gaps = [...weak]
    .sort((a, b) =>
      (b.critical - a.critical) ||
      (b.strength - a.strength) ||
      (a.tier - b.tier) ||
      (a.order - b.order))
    .slice(0, MAX_GAPS)
    .map(it => ({ ...it, evidence: QUESTION_EVIDENCE[it.id] }))

  const evidence = [...new Set([...gaps.map(g => `${g.evidence} (${g.id})`), ...reg.coreEvidence])]
  const clausesTested = new Set(items.flatMap(it => it.clauses.map(c => c.ref))).size

  return {
    id: regId,
    name: reg.name,
    fullName: reg.fullName,
    applies: reg.applies,
    scope: reg.scope,
    source: reg.source,
    percent,
    rating,
    ratingLabel: RATING_META[rating].label,
    ratingSummary: RATING_META[rating].summary,
    capped: Math.round(raw * 100) > READINESS_CAP,
    gapCount: weak.length,
    criticalGapCount: criticalGaps.length,
    gaps,
    evidence,
    assessor: reg.assessor,
    assessorWhy: reg.assessorWhy,
    nextSteps: nextStepsFor(reg, criticalGaps, weak),
    coverage: { questions: new Set(items.map(it => it.id)).size, clausesTested, clausesListed: Object.keys(reg.clauses).length },
  }
}

export function assessReadiness(answers, sector) {
  const regIds = SECTOR_REGULATIONS[sector]
  if (!regIds) return { supported: false, sector, disclaimer: DISCLAIMER, regulations: [], plan: [] }

  const regulations = regIds.map(id => assessRegulation(id, answers))

  // Likely-applicable first, then weakest rating, then lowest readiness, then listed order
  const plan = regulations
    .map((r, i) => ({ r, i }))
    .sort((a, b) =>
      (APPLIES_ORDER[a.r.applies] - APPLIES_ORDER[b.r.applies]) ||
      (RATING_ORDER[a.r.rating] - RATING_ORDER[b.r.rating]) ||
      (a.r.percent - b.r.percent) ||
      (a.i - b.i))
    .map(({ r }, i) => ({
      priority: i + 1,
      id: r.id,
      name: r.name,
      reason: `${r.applies === 'likely' ? 'Likely to apply' : 'Applies only if in scope'}; ${r.ratingLabel.toLowerCase()} at ${r.percent}% with ${r.criticalGapCount} critical gap${r.criticalGapCount === 1 ? '' : 's'}.`,
      assessor: r.assessor,
    }))

  return { supported: true, sector, disclaimer: DISCLAIMER, regulations, plan }
}
