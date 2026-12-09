import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import {
  SECTOR_RISK_PROFILES, CSF_CATEGORIES, QUESTION_CATEGORIES, CROSS_CUTTING,
  getFunctionWeights, sourcesFor,
} from '../data/sectorRiskProfiles.js'
import { getAllScores } from './scoring.js'

export const MAX_TIER = 4
export const MAX_PRIORITY = 27
export const PRIORITY_BANDS = { high: 18, medium: 8 }

export function priorityLabel(score) {
  if (score >= PRIORITY_BANDS.high) return 'High'
  if (score >= PRIORITY_BANDS.medium) return 'Medium'
  return 'Low'
}

// Highest-criticality asset protected by a category
export function assetFor(profile, category) {
  if (CROSS_CUTTING.includes(category)) {
    const top = [...profile.assets].sort((a, b) => b.criticality - a.criticality)[0]
    return { ...top, crossCutting: true }
  }
  let best = null
  for (const a of profile.assets) {
    if (a.protectedBy.includes(category) && (!best || a.criticality > best.criticality)) best = a
  }
  return best || { id: 'supporting', name: 'supporting systems', criticality: 1, source: ['CSF2'] }
}

function explain({ label, catName, category, tier, gap, asset, weight, sector }) {
  const assetPart = asset.crossCutting
    ? `it governs every critical asset, including ${asset.name}`
    : `it protects ${asset.name} (criticality ${asset.criticality}/3 in ${sector})`
  return `Ranks ${label} because ${catName} (${category}) is at Tier ${tier} of 4, ${assetPart}, and ${sector} weights this category ${weight.weight}/3 since ${weight.why}.`
}

export function prioritiseRisks(answers, sector) {
  const profile = SECTOR_RISK_PROFILES[sector]
  if (!profile) return { supported: false, sector, items: [], counts: { High: 0, Medium: 0, Low: 0 }, sources: [] }

  const fnWeights = getFunctionWeights(sector)
  const fnScores = Object.fromEntries(getAllScores(answers).map(s => [s.key, s]))
  const items = []
  let order = 0

  for (const fn of FUNCTIONS) {
    for (const q of QUESTIONS[fn.key]) {
      const idx = order++
      const tier = answers?.[fn.key]?.[q.id]
      if (!tier) continue
      const gapSeverity = MAX_TIER - tier
      if (gapSeverity <= 0) continue

      const category = QUESTION_CATEGORIES[q.id]
      const catName = CSF_CATEGORIES[category].name
      const weight = profile.categoryWeights[category]
      const asset = assetFor(profile, category)
      const priorityScore = gapSeverity * weight.weight * asset.criticality
      const label = priorityLabel(priorityScore)

      items.push({
        id: q.id,
        fn: fn.key,
        fnName: fn.name,
        fnTier: fnScores[fn.key]?.rounded ?? null,
        question: q.text,
        category,
        categoryName: catName,
        tier,
        gapSeverity,
        sectorWeight: weight.weight,
        functionWeight: fnWeights[CSF_CATEGORIES[category].fn]?.weight ?? weight.weight,
        assetId: asset.id,
        assetName: asset.name,
        assetCriticality: asset.criticality,
        priorityScore,
        label,
        why: explain({ label, catName, category, tier, gap: gapSeverity, asset, weight, sector }),
        sources: [...new Set([...weight.source, ...(asset.source || [])])],
        order: idx,
      })
    }
  }

  // Score, then asset, then sector weight, then function weight, then question order
  items.sort((a, b) =>
    b.priorityScore - a.priorityScore ||
    b.assetCriticality - a.assetCriticality ||
    b.sectorWeight - a.sectorWeight ||
    b.functionWeight - a.functionWeight ||
    a.order - b.order
  )
  items.forEach((it, i) => { it.rank = i + 1 })

  const counts = { High: 0, Medium: 0, Low: 0 }
  items.forEach(it => { counts[it.label]++ })

  return { supported: true, sector, items, counts, sources: sourcesFor(sector) }
}
