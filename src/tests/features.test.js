// Dissertation test cases T17 onwards for prioritisation, readiness, saving and reporting
import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import { prioritiseRisks, MAX_PRIORITY } from '../utils/prioritise.js'
import { assessReadiness, READINESS_CAP } from '../utils/readiness.js'
import { DISCLAIMER } from '../data/regulatoryMappings.js'
import { generatePDFReport } from '../utils/pdfReport.js'
import { buildDecisionSupportRecords, saveDecisionSupport } from '../lib/saveResults.js'
import Results from '../components/Results.jsx'

const SECTORS = ['Finance', 'Healthcare', 'Retail', 'Technology', 'Telecommunications']
const COMPLIANT = /\bcompliant\b/i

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

function resultsText(sector, answers) {
  const html = renderToString(createElement(Results, {
    profile: { orgName: 'Test Org', sector, size: 'Medium' }, answers, onRestart: () => {}, userId: null,
  }))
  return html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ')
}

const ids = res => res.items.map(i => i.id)
const item = (res, id) => res.items.find(i => i.id === id)

describe('Industry-aware risk prioritisation', () => {
  it('T17 ranks the same answers differently for Healthcare and Finance', () => {
    const a = uniform(2)
    expect(ids(prioritiseRisks(a, 'Healthcare'))).not.toEqual(ids(prioritiseRisks(a, 'Finance')))
  })

  it('T18 ranks a patient-record weakness High for Healthcare', () => {
    const it2 = item(prioritiseRisks(uniform(2), 'Healthcare'), 'PR2')
    expect(it2.label).toBe('High')
    expect(it2.why).toMatch(/patient records/)
  })

  it('T19 ranks a payment-system weakness High for Finance and Medium for Healthcare', () => {
    expect(item(prioritiseRisks(uniform(2), 'Finance'), 'PR4').label).toBe('High')
    expect(item(prioritiseRisks(uniform(2), 'Healthcare'), 'PR4').label).toBe('Medium')
  })

  it('T20 computes every priority as gap x sector weight x asset criticality, within 1 to 27', () => {
    for (const sector of SECTORS) {
      for (const it of prioritiseRisks(uniform(1), sector).items) {
        expect(it.priorityScore).toBe(it.gapSeverity * it.sectorWeight * it.assetCriticality)
        expect(it.priorityScore).toBeGreaterThanOrEqual(1)
        expect(it.priorityScore).toBeLessThanOrEqual(MAX_PRIORITY)
      }
    }
  })

  it('T21 gives the same ranking every time, whatever order the answers arrive in', () => {
    const a = randomAnswers(seeded(3))
    const reversed = Object.fromEntries(Object.entries(a).reverse().map(([k, v]) => [k, Object.fromEntries(Object.entries(v).reverse())]))
    expect(prioritiseRisks(reversed, 'Finance')).toEqual(prioritiseRisks(a, 'Finance'))
  })

  it('T22 edge case, no weaknesses: all Tier 4 gives no risks and a clear message', () => {
    for (const sector of SECTORS) {
      const res = prioritiseRisks(uniform(4), sector)
      expect(res.items).toEqual([])
      expect(res.counts).toEqual({ High: 0, Medium: 0, Low: 0 })
    }
    expect(resultsText('Healthcare', uniform(4))).toContain('No prioritised risks remain')
  })

  it('T23 edge case, all weaknesses: all Tier 1 ranks all 24 practices, each explained', () => {
    for (const sector of SECTORS) {
      const res = prioritiseRisks(uniform(1), sector)
      expect(res.items).toHaveLength(24)
      expect(res.items.map(i => i.rank)).toEqual([...Array(24).keys()].map(i => i + 1))
      res.items.forEach(i => expect(i.why).toMatch(new RegExp(`^Ranks ${i.label} because`)))
      expect(res.counts.Low).toBe(0)
    }
  })

  it('T24 edge case, unknown sector: no ranking and the results page still renders', () => {
    const res = prioritiseRisks(uniform(2), 'Agriculture')
    expect(res.supported).toBe(false)
    expect(res.items).toEqual([])
    const text = resultsText('Agriculture', uniform(2))
    expect(text).toContain('Overall Maturity Score')
    expect(text).not.toContain('Prioritised Risks')
  })
})

describe('Indicative regulatory readiness', () => {
  it('T25 never exceeds 90% readiness, across perfect and 500 random assessments', () => {
    for (const sector of SECTORS) {
      assessReadiness(uniform(4), sector).regulations.forEach(r => expect(r.percent).toBe(READINESS_CAP))
    }
    const rand = seeded(11)
    for (let n = 0; n < 500; n++) {
      const a = randomAnswers(rand)
      for (const sector of SECTORS) {
        assessReadiness(a, sector).regulations.forEach(r => expect(r.percent).toBeLessThanOrEqual(READINESS_CAP))
      }
    }
  })

  it('T26 shows the disclaimer and never shows "100%" or "compliant" on the results page', () => {
    for (const sector of SECTORS) {
      const text = resultsText(sector, uniform(4))
      expect(text).toContain(DISCLAIMER)
      expect(text).not.toMatch(/\b100%/)
      expect(text).not.toMatch(COMPLIANT)
    }
  })

  it('T27 holds UK GDPR at amber when breach notification (Art 33/34) is weak', () => {
    const a = uniform(4)
    a.RS.RS2 = 1
    const gdpr = assessReadiness(a, 'Retail').regulations.find(r => r.id === 'UKGDPR')
    expect(gdpr.rating).toBe('amber')
    expect(gdpr.gaps[0].clauses.map(c => c.ref)).toEqual(['Art 33', 'Art 34'])
  })

  it('T28 lists only the regulations relevant to each sector', () => {
    const regs = s => assessReadiness(uniform(2), s).regulations.map(r => r.id)
    expect(regs('Healthcare')).toEqual(['UKGDPR', 'NIS2', 'HIPAA'])
    expect(regs('Finance')).toEqual(['UKGDPR', 'DORA', 'PCIDSS', 'GLBA', 'SOX'])
    expect(regs('Retail')).toEqual(['UKGDPR', 'PCIDSS'])
  })

  it('T29 edge case, no weaknesses: 90%, green, no gaps, evidence list still given', () => {
    for (const sector of SECTORS) {
      for (const r of assessReadiness(uniform(4), sector).regulations) {
        expect(r.rating).toBe('green')
        expect(r.gaps).toEqual([])
        expect(r.evidence.length).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('T30 edge case, all weaknesses: 0%, red, critical gaps first, assessor named', () => {
    for (const sector of SECTORS) {
      for (const r of assessReadiness(uniform(1), sector).regulations) {
        expect(r.percent).toBe(0)
        expect(r.rating).toBe('red')
        expect(r.gaps.length).toBeGreaterThan(0)
        if (r.criticalGapCount) expect(r.gaps[0].critical).toBe(true)
        expect(r.nextSteps.at(-1)).toMatch(/^Engage /)
      }
    }
  })

  it('T31 edge case, unknown sector: no readiness, but the disclaimer is still returned', () => {
    const res = assessReadiness(uniform(2), 'Agriculture')
    expect(res.supported).toBe(false)
    expect(res.disclaimer).toBe(DISCLAIMER)
    expect(resultsText('Agriculture', uniform(2))).not.toContain('Regulatory Readiness')
  })
})

describe('Saving and reporting', () => {
  it('T32 builds save rows that fit the database constraints', () => {
    for (const sector of SECTORS) {
      for (const tier of [1, 2, 3, 4]) {
        const rec = buildDecisionSupportRecords('a1', { sector }, uniform(tier))
        expect(['Partial', 'Risk Informed', 'Repeatable', 'Adaptive']).toContain(rec.assessment.overall_tier)
        rec.riskRows.forEach(r => {
          expect(r.priority_score).toBeGreaterThanOrEqual(1)
          expect(r.priority_score).toBeLessThanOrEqual(27)
          expect(['High', 'Medium', 'Low']).toContain(r.priority_label)
        })
        rec.readinessRows.forEach(r => {
          expect(r.readiness_pct).toBeGreaterThanOrEqual(0)
          expect(r.readiness_pct).toBeLessThanOrEqual(90)
          expect(['red', 'amber', 'green']).toContain(r.rating)
        })
      }
    }
  })

  it('T39 keeps the core save working if the new tables do not exist yet', async () => {
    const failing = {
      from: () => ({
        update: () => ({ eq: async () => ({ error: { message: 'column "risk_summary" does not exist' } }) }),
        insert: async () => ({ error: null }),
      }),
    }
    const res = await saveDecisionSupport(failing, 'a1', { sector: 'Retail' }, uniform(2))
    expect(res.ok).toBe(false)
    expect(res.table).toBe('assessments')

    const throwing = { from: () => { throw new Error('network down') } }
    await expect(saveDecisionSupport(throwing, 'a1', { sector: 'Retail' }, uniform(2))).resolves.toMatchObject({ ok: false })
  })

  it('T40 shows both new panels on the results page in the right order', () => {
    const text = resultsText('Finance', uniform(2))
    const p = text.indexOf('Prioritised Risks')
    const r = text.indexOf('Regulatory Readiness')
    expect(p).toBeGreaterThan(-1)
    expect(r).toBeGreaterThan(p)
  })

  it('T41 includes the new sections and the disclaimer in the PDF report', () => {
    const doc = generatePDFReport({ orgName: 'Test Org', sector: 'Healthcare', size: 'Medium' }, uniform(2), { save: false })
    const out = doc.output()
    expect(out).toContain('2. Prioritised Risks')
    expect(out).toContain('3. Regulatory Readiness')
    expect(out).toContain('Indicative readiness only, based on self-assessment.')
    expect(out).not.toMatch(/\b100%/)
  })
})
