import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import {
  assessReadiness, assessRegulation, ratingFor, evidenceScore,
  READINESS_CAP, RATING_META, MAX_GAPS,
} from './readiness.js'
import {
  REGULATIONS, SECTOR_REGULATIONS, QUESTION_MAPPINGS, QUESTION_EVIDENCE, DISCLAIMER,
} from '../data/regulatoryMappings.js'
import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import RegulatoryReadiness from '../components/RegulatoryReadiness.jsx'

const SECTORS = Object.keys(SECTOR_REGULATIONS)
const COMPLIANT = /\bcompliant\b|fully compliant|compliance achieved/i

function uniform(tier) {
  const a = {}
  for (const fn of FUNCTIONS) {
    a[fn.key] = {}
    for (const q of QUESTIONS[fn.key]) a[fn.key][q.id] = tier
  }
  return a
}

function seeded(seed) {
  let t = seed
  return () => {
    t = (t + 0x6D2B79F5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function randomAnswers(rand) {
  const a = {}
  for (const fn of FUNCTIONS) {
    a[fn.key] = {}
    for (const q of QUESTIONS[fn.key]) a[fn.key][q.id] = 1 + Math.floor(rand() * 4)
  }
  return a
}

function panelText(sector, answers) {
  const html = renderToString(createElement(RegulatoryReadiness, { profile: { sector }, answers }))
  return html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
}

describe('regulatoryMappings data', () => {
  it('R1 maps every question to at least one regulation clause', () => {
    const ids = FUNCTIONS.flatMap(fn => QUESTIONS[fn.key].map(q => q.id))
    expect(ids).toHaveLength(24)
    ids.forEach(id => {
      expect(QUESTION_MAPPINGS[id].length).toBeGreaterThan(0)
      expect(QUESTION_EVIDENCE[id]).toBeTruthy()
    })
  })

  it('R2 cites a defined clause with an official https source for every mapping', () => {
    for (const maps of Object.values(QUESTION_MAPPINGS)) {
      for (const mp of maps) {
        const reg = REGULATIONS[mp.reg]
        expect(reg).toBeDefined()
        expect([1, 2]).toContain(mp.strength)
        expect(reg.source.url).toMatch(/^https:\/\//)
        mp.clauses.forEach(c => {
          expect(reg.clauses[c]).toBeDefined()
          expect(reg.clauses[c].url).toMatch(/^https:\/\//)
        })
      }
    }
  })

  it('R3 maps every listed clause to at least one question', () => {
    for (const [id, reg] of Object.entries(REGULATIONS)) {
      const used = new Set(Object.values(QUESTION_MAPPINGS).flat().filter(mp => mp.reg === id).flatMap(mp => mp.clauses))
      expect(Object.keys(reg.clauses).filter(c => !used.has(c))).toEqual([])
    }
  })

  it('R4 names an assessor, scope and core evidence for every regulation', () => {
    for (const reg of Object.values(REGULATIONS)) {
      expect(reg.assessor.length).toBeGreaterThan(10)
      expect(reg.scope.length).toBeGreaterThan(10)
      expect(reg.coreEvidence.length).toBeGreaterThanOrEqual(3)
    }
    expect(REGULATIONS.PCIDSS.assessor).toMatch(/Qualified Security Assessor/)
    expect(REGULATIONS.UKGDPR.assessor).toMatch(/Data Protection Officer/)
  })

  it('R5 uses the agreed disclaimer wording', () => {
    expect(DISCLAIMER).toBe('Indicative readiness only, based on self-assessment. Formal compliance status requires assessment by a qualified professional. Use the gaps and evidence list below to prepare for that assessment.')
  })
})

describe('readiness never shows as 100% compliant', () => {
  it('R6 caps readiness below 100% even when every answer is Tier 4', () => {
    for (const sector of SECTORS) {
      for (const r of assessReadiness(uniform(4), sector).regulations) {
        expect(r.percent).toBe(READINESS_CAP)
        expect(r.percent).toBeLessThan(100)
        expect(r.capped).toBe(true)
      }
    }
  })

  it('R7 stays below 100% across 500 random assessments in every sector', () => {
    const rand = seeded(42)
    for (let i = 0; i < 500; i++) {
      const answers = randomAnswers(rand)
      for (const sector of SECTORS) {
        for (const r of assessReadiness(answers, sector).regulations) {
          expect(r.percent).toBeGreaterThanOrEqual(0)
          expect(r.percent).toBeLessThanOrEqual(READINESS_CAP)
        }
      }
    }
  })

  it('R8 never labels any rating, summary or step as compliant', () => {
    Object.values(RATING_META).forEach(m => {
      expect(m.label).not.toMatch(COMPLIANT)
      expect(m.summary).not.toMatch(COMPLIANT)
    })
    for (const sector of SECTORS) {
      for (const tier of [1, 2, 3, 4]) {
        const res = assessReadiness(uniform(tier), sector)
        for (const r of res.regulations) {
          expect(r.ratingLabel).not.toMatch(COMPLIANT)
          expect(r.ratingSummary).not.toMatch(COMPLIANT)
          r.nextSteps.forEach(s => expect(s).not.toMatch(COMPLIANT))
        }
        res.plan.forEach(p => expect(p.reason).not.toMatch(COMPLIANT))
      }
    }
  })

  it('R9 renders no "100%" and no "compliant" in the panel for a perfect score', () => {
    for (const sector of SECTORS) {
      const text = panelText(sector, uniform(4))
      expect(text).not.toMatch(/\b100%/)
      expect(text).not.toMatch(COMPLIANT)
      expect(text).toContain(DISCLAIMER)
      expect(text).toContain(`${READINESS_CAP}%`)
    }
  })
})

describe('assessReadiness', () => {
  it('R10 scores readiness as an evidence-weighted average of mapped answers', () => {
    expect(evidenceScore(1)).toBe(0)
    expect(evidenceScore(4)).toBe(1)
    expect(assessRegulation('UKGDPR', uniform(1)).percent).toBe(0)
    expect(assessRegulation('UKGDPR', uniform(3)).percent).toBe(75)
  })

  it('R11 rates red below 50, amber from 50, and green from 75 only with no critical gap', () => {
    expect(ratingFor(49, false)).toBe('red')
    expect(ratingFor(50, false)).toBe('amber')
    expect(ratingFor(75, false)).toBe('green')
    expect(ratingFor(90, true)).toBe('amber')
  })

  it('R12 holds a strong regulation at amber when a breach-notification practice is weak', () => {
    const answers = uniform(4)
    answers.RS.RS2 = 1
    const gdpr = assessRegulation('UKGDPR', answers)
    expect(gdpr.percent).toBeGreaterThanOrEqual(75)
    expect(gdpr.rating).toBe('amber')
    expect(gdpr.gaps[0].critical).toBe(true)
    expect(gdpr.gaps[0].clauses.map(c => c.ref)).toEqual(['Art 33', 'Art 34'])
    expect(gdpr.nextSteps[0]).toMatch(/critical gaps first.*: Art 33, Art 34\./)
  })

  it('R13 lists at most five gaps, critical first, each with clause references and evidence', () => {
    const r = assessRegulation('PCIDSS', uniform(1))
    expect(r.gaps.length).toBe(MAX_GAPS)
    expect(r.gaps[0].critical).toBe(true)
    r.gaps.forEach(g => {
      expect(g.clauses.length).toBeGreaterThan(0)
      expect(g.evidence).toBe(QUESTION_EVIDENCE[g.id])
    })
    expect(r.evidence).toEqual(expect.arrayContaining(REGULATIONS.PCIDSS.coreEvidence))
  })

  it('R14 ends every set of next steps with the professional to engage', () => {
    for (const sector of SECTORS) {
      for (const r of assessReadiness(uniform(2), sector).regulations) {
        expect(r.nextSteps.at(-1)).toMatch(/^Engage /)
      }
    }
    const pci = assessRegulation('PCIDSS', uniform(2))
    expect(pci.nextSteps[0]).toMatch(/^Confirm whether PCI DSS/)
    expect(pci.nextSteps.at(-1)).toMatch(/Qualified Security Assessor/)
  })

  it('R15 orders the plan with likely-applicable regulations first', () => {
    const plan = assessReadiness(uniform(2), 'Telecommunications').plan
    expect(plan.map(p => p.id).slice(0, 2).sort()).toEqual(['TSA', 'UKGDPR'])
    expect(plan.map(p => p.priority)).toEqual([1, 2, 3])
  })

  it('R16 shows sector-relevant regulations only', () => {
    expect(assessReadiness(uniform(2), 'Healthcare').regulations.map(r => r.id)).toEqual(['UKGDPR', 'NIS2', 'HIPAA'])
    expect(assessReadiness(uniform(2), 'Retail').regulations.map(r => r.id)).toEqual(['UKGDPR', 'PCIDSS'])
  })

  it('R17 is deterministic and does not change the answers', () => {
    const answers = randomAnswers(seeded(7))
    const copy = JSON.parse(JSON.stringify(answers))
    expect(assessReadiness(answers, 'Finance')).toEqual(assessReadiness(copy, 'Finance'))
    expect(answers).toEqual(copy)
  })

  it('R18 returns an unsupported result for an unknown sector, still with the disclaimer', () => {
    const res = assessReadiness(uniform(2), 'Agriculture')
    expect(res.supported).toBe(false)
    expect(res.regulations).toEqual([])
    expect(res.disclaimer).toBe(DISCLAIMER)
  })
})
