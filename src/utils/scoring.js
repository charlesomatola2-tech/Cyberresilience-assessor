import { TIER_META } from '../data/recommendations.js'
import { FUNCTIONS } from '../data/questions.js'

export function getFunctionScore(answers, key) {
  const vals = Object.values(answers[key] || {})
  if (!vals.length) return 0
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

export function getAllScores(answers) {
  return FUNCTIONS.map(fn => {
    const score = getFunctionScore(answers, fn.key)
    const rounded = Math.round(score)
    const tier = getTierMeta(rounded)
    return { ...fn, score: parseFloat(score.toFixed(2)), rounded, tier }
  })
}

export function getTotalScore(answers) {
  return getAllScores(answers).reduce((sum, s) => sum + s.rounded, 0)
}

export function getTierMeta(score) {
  if (score <= 1) return TIER_META[0]
  if (score <= 2) return TIER_META[1]
  if (score <= 3) return TIER_META[2]
  return TIER_META[3]
}

export function getOverallTier(answers) {
  const scores = getAllScores(answers)
  const avg = scores.reduce((s, fn) => s + fn.rounded, 0) / scores.length
  return getTierMeta(Math.round(avg))
}
