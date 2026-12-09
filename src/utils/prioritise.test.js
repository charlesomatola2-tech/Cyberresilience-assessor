import { describe, it, expect } from 'vitest'
import { prioritiseRisks, priorityLabel, assetFor } from './prioritise.js'
import { FUNCTIONS, QUESTIONS } from '../data/questions.js'
import {
  SECTOR_RISK_PROFILES, CSF_CATEGORIES, QUESTION_CATEGORIES, SOURCES, getFunctionWeights,
} from '../data/sectorRiskProfiles.js'

function uniform(tier) {
  const a = {}
  for (const fn of FUNCTIONS) {
    a[fn.key] = {}
    for (const q of QUESTIONS[fn.key]) a[fn.key][q.id] = tier
  }
  return a
}

const byId = (res, id) => res.items.find(i => i.id === id)
const order = res => res.items.map(i => i.id)

describe('sectorRiskProfiles data', () => {
  const sectors = Object.keys(SECTOR_RISK_PROFILES)

  it('P1 covers every sector offered in the Profile screen', () => {
    expect(sectors.sort()).toEqual(['Finance', 'Healthcare', 'Retail', 'Technology', 'Telecommunications'])
  })

  it('P2 gives every sector a 1-3 weight with a known source for all 22 CSF 2.0 categories', () => {
    for (const s of sectors) {
      const cw = SECTOR_RISK_PROFILES[s].categoryWeights
      expect(Object.keys(cw).sort()).toEqual(Object.keys(CSF_CATEGORIES).sort())
      for (const entry of Object.values(cw)) {
        expect([1, 2, 3]).toContain(entry.weight)
        expect(entry.source.length).toBeGreaterThan(0)
        entry.source.forEach(k => expect(SOURCES[k]).toBeDefined())
        expect(entry.why.length).toBeGreaterThan(10)
      }
    }
  })

  it('P3 gives every asset and regulation a 1-3 criticality or scope with a known source', () => {
    for (const s of sectors) {
      const p = SECTOR_RISK_PROFILES[s]
      for (const a of p.assets) {
        expect([1, 2, 3]).toContain(a.criticality)
        a.protectedBy.forEach(c => expect(CSF_CATEGORIES[c]).toBeDefined())
        a.source.forEach(k => expect(SOURCES[k]).toBeDefined())
      }
      expect(p.regulations.length).toBeGreaterThan(0)
      p.regulations.forEach(r => r.source.forEach(k => expect(SOURCES[k]).toBeDefined()))
    }
  })

  it('P4 maps all 24 questions to a CSF 2.0 category', () => {
    const ids = FUNCTIONS.flatMap(fn => QUESTIONS[fn.key].map(q => q.id))
    expect(ids).toHaveLength(24)
    ids.forEach(id => expect(CSF_CATEGORIES[QUESTION_CATEGORIES[id]]).toBeDefined())
  })

  it('P5 derives each function weight from its highest category weight', () => {
    const fw = getFunctionWeights('Finance')
    expect(fw.GV.weight).toBe(3)
    expect(fw.GV.setBy).toEqual(expect.arrayContaining(['GV.RM', 'GV.OV', 'GV.SC']))
    expect(Object.keys(fw).sort()).toEqual(['DE', 'GV', 'ID', 'PR', 'RC', 'RS'])
  })
})

describe('prioritiseRisks', () => {
  it('P6 computes priorityScore = gapSeverity x sectorWeight x assetCriticality', () => {
    const res = prioritiseRisks(uniform(2), 'Healthcare')
    for (const it of res.items) {
      expect(it.gapSeverity).toBe(2)
      expect(it.priorityScore).toBe(it.gapSeverity * it.sectorWeight * it.assetCriticality)
    }
  })

  it('P7 labels High at 18 or more, Medium from 8 to 17 and Low below 8', () => {
    expect(priorityLabel(27)).toBe('High')
    expect(priorityLabel(18)).toBe('High')
    expect(priorityLabel(17)).toBe('Medium')
    expect(priorityLabel(8)).toBe('Medium')
    expect(priorityLabel(7)).toBe('Low')
    expect(priorityLabel(1)).toBe('Low')
  })

  it('P8 ranks the same answers differently for Healthcare and Finance (banking)', () => {
    const answers = uniform(2)
    const health = prioritiseRisks(answers, 'Healthcare')
    const bank = prioritiseRisks(answers, 'Finance')
    expect(order(health)).not.toEqual(order(bank))
    expect(health.counts).not.toEqual(bank.counts)
  })

  it('P9 ranks a patient-record weakness High for Healthcare', () => {
    const it = byId(prioritiseRisks(uniform(2), 'Healthcare'), 'PR2')
    expect(it.label).toBe('High')
    expect(it.assetId).toBe('patient_records')
    expect(it.why).toMatch(/patient records/)
  })

  it('P10 ranks a payment-system weakness High for banking but only Medium for Healthcare', () => {
    const bank = byId(prioritiseRisks(uniform(2), 'Finance'), 'PR4')
    const health = byId(prioritiseRisks(uniform(2), 'Healthcare'), 'PR4')
    expect(bank.label).toBe('High')
    expect(bank.assetId).toBe('payment_services')
    expect(bank.why).toMatch(/payment/)
    expect(health.label).toBe('Medium')
    expect(bank.rank).toBeLessThan(health.rank)
  })

  it('P11 ranks staff-error training High for Healthcare but Medium for banking', () => {
    expect(byId(prioritiseRisks(uniform(2), 'Healthcare'), 'PR3').label).toBe('High')
    expect(byId(prioritiseRisks(uniform(2), 'Finance'), 'PR3').label).toBe('Medium')
  })

  it('P12 puts the sector crown jewel first when only two practices are weak', () => {
    const answers = uniform(4)
    answers.PR.PR2 = 1
    answers.PR.PR4 = 1
    const health = prioritiseRisks(answers, 'Healthcare')
    const bank = prioritiseRisks(answers, 'Finance')
    expect(order(health)).toEqual(['PR2', 'PR4'])
    expect(health.items.map(i => i.label)).toEqual(['High', 'High'])
    expect(health.items[0].priorityScore).toBeGreaterThan(health.items[1].priorityScore)
    expect(bank.items.every(i => i.priorityScore === 27)).toBe(true)
  })

  it('P13 is deterministic: same input gives identical output', () => {
    const answers = uniform(2)
    answers.GV.GV1 = 1
    answers.DE.DE2 = 3
    const a = prioritiseRisks(answers, 'Healthcare')
    const b = prioritiseRisks(JSON.parse(JSON.stringify(answers)), 'Healthcare')
    expect(b).toEqual(a)
    for (let i = 0; i < 5; i++) expect(prioritiseRisks(answers, 'Finance')).toEqual(prioritiseRisks(answers, 'Finance'))
  })

  it('P14 is deterministic when answer keys arrive in a different order', () => {
    const answers = uniform(2)
    answers.RC.RC3 = 1
    const reversed = {}
    for (const fn of Object.keys(answers).reverse()) {
      reversed[fn] = {}
      for (const q of Object.keys(answers[fn]).reverse()) reversed[fn][q] = answers[fn][q]
    }
    expect(prioritiseRisks(reversed, 'Finance')).toEqual(prioritiseRisks(answers, 'Finance'))
  })

  it('P15 does not change the answers it is given', () => {
    const answers = uniform(2)
    const copy = JSON.parse(JSON.stringify(answers))
    prioritiseRisks(answers, 'Retail')
    expect(answers).toEqual(copy)
  })

  it('P16 excludes Tier 4 practices and returns no risks for a fully Adaptive organisation', () => {
    const res = prioritiseRisks(uniform(4), 'Healthcare')
    expect(res.items).toHaveLength(0)
    expect(res.counts).toEqual({ High: 0, Medium: 0, Low: 0 })
  })

  it('P17 returns an unsupported result for an unknown sector', () => {
    const res = prioritiseRisks(uniform(2), 'Agriculture')
    expect(res.supported).toBe(false)
    expect(res.items).toEqual([])
  })

  it('P18 gives cross-cutting governance categories the sector top asset criticality', () => {
    const a = assetFor(SECTOR_RISK_PROFILES.Finance, 'GV.OV')
    expect(a.crossCutting).toBe(true)
    expect(a.criticality).toBe(3)
  })

  it('P19 explains every item in one sentence that names its label', () => {
    const res = prioritiseRisks(uniform(1), 'Telecommunications')
    for (const it of res.items) {
      expect(it.why.startsWith(`Ranks ${it.label} because`)).toBe(true)
      expect(it.why.trim().endsWith('.')).toBe(true)
      expect(it.why.match(/\. [A-Z]/)).toBeNull()
    }
  })
})
