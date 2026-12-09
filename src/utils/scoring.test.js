import { describe, it, expect } from 'vitest'
import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import { getFunctionScore, getAllScores, getTotalScore, getOverallTier, getTierMeta } from './scoring.js'

// Builds an answers object with the given tier for every question
function uniformAnswers(tier) {
  const a = {}
  for (const fn of FUNCTIONS) {
    a[fn.key] = {}
    for (const q of QUESTIONS[fn.key]) a[fn.key][q.id] = tier
  }
  return a
}

// Builds answers where each function's questions all take that function's tier
function perFunctionAnswers(tiers) {
  const a = {}
  FUNCTIONS.forEach((fn, i) => {
    a[fn.key] = {}
    for (const q of QUESTIONS[fn.key]) a[fn.key][q.id] = tiers[i]
  })
  return a
}

// Same tier-label rule as History.jsx
function historyTierLabel(score) {
  if (score >= 3.5) return 'Adaptive'
  if (score >= 2.5) return 'Repeatable'
  if (score >= 1.5) return 'Risk-Informed'
  return 'Partial'
}

describe('Question bank', () => {
  it('U1 covers all six NIST CSF 2.0 functions', () => {
    expect(FUNCTIONS.map(f => f.key)).toEqual(['GV', 'ID', 'PR', 'DE', 'RS', 'RC'])
  })
  it('U2 has four questions per function (24 in total)', () => {
    for (const fn of FUNCTIONS) expect(QUESTIONS[fn.key]).toHaveLength(4)
  })
  it('U3 offers tiers 1 to 4 on every question', () => {
    for (const fn of FUNCTIONS)
      for (const q of QUESTIONS[fn.key])
        expect(q.options.map(o => o.t)).toEqual([1, 2, 3, 4])
  })
  it('U4 uses unique question ids', () => {
    const ids = FUNCTIONS.flatMap(fn => QUESTIONS[fn.key].map(q => q.id))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('Scoring engine', () => {
  it('U5 all Tier 1 answers give a total of 6 and overall Partial', () => {
    const a = uniformAnswers(1)
    expect(getTotalScore(a)).toBe(6)
    expect(getOverallTier(a).label).toBe('Partial')
  })
  it('U6 all Tier 4 answers give a total of 24 and overall Adaptive', () => {
    const a = uniformAnswers(4)
    expect(getTotalScore(a)).toBe(24)
    expect(getOverallTier(a).label).toBe('Adaptive')
  })
  it('U7 a function score is the mean of its four answers', () => {
    const a = { GV: { GV1: 1, GV2: 2, GV3: 2, GV4: 3 } }
    expect(getFunctionScore(a, 'GV')).toBe(2)
  })
  it('U8 a mean of 2.5 rounds up to Tier 3', () => {
    const a = uniformAnswers(2)
    a.GV = { GV1: 2, GV2: 2, GV3: 3, GV4: 3 }
    const gv = getAllScores(a).find(s => s.key === 'GV')
    expect(gv.score).toBe(2.5)
    expect(gv.rounded).toBe(3)
  })
  it('U9 mixed function tiers GV2 ID3 PR1 DE4 RS2 RC3 give a total of 15', () => {
    expect(getTotalScore(perFunctionAnswers([2, 3, 1, 4, 2, 3]))).toBe(15)
  })
  it('U10 an unanswered function scores 0', () => {
    expect(getFunctionScore({}, 'GV')).toBe(0)
  })
  it('U11 tier boundaries map 1, 2, 3, 4 to the four tiers', () => {
    expect([1, 2, 3, 4].map(s => getTierMeta(s).label))
      .toEqual(['Partial', 'Risk Informed', 'Repeatable', 'Adaptive'])
  })
})

describe('Case study profiles (Table 12) run through the scoring engine', () => {
  const cases = {
    'Equifax':           [1, 1, 1, 1, 2, 2],
    'Capital One':       [2, 2, 1, 2, 2, 3],
    'Change Healthcare': [1, 1, 1, 1, 1, 2],
    'Marks & Spencer':   [2, 2, 2, 1, 2, 2],
    'T-Mobile US':       [1, 1, 1, 1, 2, 2],
  }
  const expectedTotals = { 'Equifax': 8, 'Capital One': 12, 'Change Healthcare': 7, 'Marks & Spencer': 11, 'T-Mobile US': 8 }

  for (const [org, tiers] of Object.entries(cases)) {
    it(`U12 ${org} total matches Table 12`, () => {
      expect(getTotalScore(perFunctionAnswers(tiers))).toBe(expectedTotals[org])
    })
  }

  it('U13 results screen and history screen give the same overall tier', () => {
    const mismatches = []
    for (const [org, tiers] of Object.entries(cases)) {
      const a = perFunctionAnswers(tiers)
      const results = getOverallTier(a).label.replace(' ', '-')
      const history = historyTierLabel(getTotalScore(a) / 6)
      if (results !== history) mismatches.push(`${org}: results=${results}, history=${history}`)
    }
    expect(mismatches).toEqual([])
  })
})

describe('Overall tier bands by total score', () => {
  it('U14 totals map to tiers by rounding the mean function score', () => {
    const bands = {}
    for (let total = 6; total <= 24; total++) {
      const base = Math.floor(total / 6), extra = total % 6
      const tiers = Array.from({ length: 6 }, (_, i) => base + (i < extra ? 1 : 0))
      bands[total] = getOverallTier(perFunctionAnswers(tiers)).label
    }
    expect(bands).toEqual({
      6: 'Partial', 7: 'Partial', 8: 'Partial',
      9: 'Risk Informed', 10: 'Risk Informed', 11: 'Risk Informed', 12: 'Risk Informed', 13: 'Risk Informed', 14: 'Risk Informed',
      15: 'Repeatable', 16: 'Repeatable', 17: 'Repeatable', 18: 'Repeatable', 19: 'Repeatable', 20: 'Repeatable',
      21: 'Adaptive', 22: 'Adaptive', 23: 'Adaptive', 24: 'Adaptive',
    })
  })
})
