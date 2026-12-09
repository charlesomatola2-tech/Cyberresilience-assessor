// Breach cost simulator: indicative estimates, not predictions.
// Annual loss = likelihood x cost per incident (a FAIR-style frequency x magnitude split).
import { FUNCTIONS } from '../data/questions.js'
import { SECTOR_RISK_PROFILES } from '../data/sectorRiskProfiles.js'
import {
  SCENARIOS, BASE_COST_USDM, BASE_LIKELIHOOD, SIZE_FACTORS, SCALE_FACTORS,
  IMPACT_BY_TIER, LIKELIHOOD_BY_TIER, RANGE, MAX_LIKELIHOOD, SIM_SOURCES,
} from '../data/simulatorAssumptions.js'
import { getAllScores } from './scoring.js'

const FN_KEYS = FUNCTIONS.map(f => f.key)
const SMALL = 'Small (under 50 employees)'
const round2 = n => Math.round(n * 100) / 100
const round4 = n => Math.round(n * 10000) / 10000

export function currentTiers(answers) {
  return Object.fromEntries(getAllScores(answers).map(s => [s.key, s.rounded]))
}

// Default inputs for a sector, size and scenario, each with its source
export function defaultInputs(sector, size, scenario = 'ransomware') {
  const cost = BASE_COST_USDM[scenario][sector] || BASE_COST_USDM[scenario].default
  const isSmall = size === SMALL
  const like = scenario === 'ransomware' && isSmall
    ? BASE_LIKELIHOOD.ransomware.small
    : BASE_LIKELIHOOD[scenario][sector] || BASE_LIKELIHOOD[scenario].default
  const sizeEntry = SIZE_FACTORS[size] || SIZE_FACTORS['Large (over 250 employees)']
  const sizeFactor = scenario === 'ransomware' && !isSmall
    ? { value: 1, source: 'SOPHOS24', basis: 'the ransomware survey already covers organisations of 100-5,000 employees' }
    : sizeEntry
  return {
    scenario,
    baseCostUSDm: cost.value,
    baseLikelihood: like.value,
    sizeFactor: sizeFactor.value,
    scale: 'typical',
    impactByTier: { ...IMPACT_BY_TIER.values },
    likelihoodByTier: { ...LIKELIHOOD_BY_TIER.values },
    rangeLow: RANGE.low,
    rangeHigh: RANGE.high,
    provenance: { cost, likelihood: like, size: sizeFactor },
  }
}

function validTierMap(map) {
  return map && FN_KEYS.every(k => Number.isInteger(map[k]) && map[k] >= 1 && map[k] <= 4)
}

function validFactorTable(t) {
  return t && [1, 2, 3, 4].every(k => typeof t[k] === 'number' && t[k] > 0 && t[k] <= 10)
}

const geomean = xs => Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / xs.length)

function estimate(tiers, inputs) {
  const sc = SCENARIOS[inputs.scenario]
  const likelihoodFactor = geomean(sc.likelihoodFunctions.map(f => inputs.likelihoodByTier[tiers[f]]))
  const impactFactor = geomean(sc.impactFunctions.map(f => inputs.impactByTier[tiers[f]]))
  const scaleFactor = inputs.scenario === 'dataBreach' ? SCALE_FACTORS[inputs.scale].value : 1
  const central = inputs.baseCostUSDm * inputs.sizeFactor * scaleFactor * impactFactor
  const cost = { low: round2(central * inputs.rangeLow), central: round2(central), high: round2(central * inputs.rangeHigh) }

  let likelihood = null
  let annual = null
  if (inputs.baseLikelihood != null) {
    likelihood = round4(Math.min(MAX_LIKELIHOOD, inputs.baseLikelihood * likelihoodFactor))
    annual = {
      low: round2(cost.low * likelihood),
      central: round2(cost.central * likelihood),
      high: round2(cost.high * likelihood),
    }
  }
  return { likelihoodFactor: round4(likelihoodFactor), impactFactor: round4(impactFactor), likelihood, costPerIncident: cost, annualLoss: annual }
}

const pctChange = (from, to) => (from > 0 ? Math.round(((to - from) / from) * 1000) / 10 : 0)

export function simulate({ sector, size, answers, whatIfTiers, inputs }) {
  if (!SECTOR_RISK_PROFILES[sector]) return { supported: false, sector }
  const scenario = inputs?.scenario || 'ransomware'
  if (!SCENARIOS[scenario]) return { supported: false, sector }
  const base = defaultInputs(sector, size, scenario)
  const merged = { ...base, ...(inputs || {}), scenario }

  if (!(merged.baseCostUSDm > 0) || !(merged.sizeFactor > 0)) return { supported: false, sector }
  if (merged.baseLikelihood != null && !(merged.baseLikelihood >= 0 && merged.baseLikelihood <= 1)) return { supported: false, sector }
  if (!validFactorTable(merged.impactByTier) || !validFactorTable(merged.likelihoodByTier)) return { supported: false, sector }
  if (!(merged.rangeLow > 0 && merged.rangeLow <= 1 && merged.rangeHigh >= 1)) return { supported: false, sector }
  if (!SCALE_FACTORS[merged.scale]) return { supported: false, sector }

  const tiers = currentTiers(answers)
  const target = validTierMap(whatIfTiers) ? whatIfTiers : tiers
  const current = estimate(tiers, merged)
  const whatIf = estimate(target, merged)

  const warnings = []
  if (size === SMALL) warnings.push(SIZE_FACTORS[SMALL].warning)
  if (merged.baseLikelihood == null) warnings.push('No annual likelihood is set, so only the cost of one incident is shown.')
  if (merged.scale === 'mega') warnings.push('Mega breaches vary widely; IBM reports far higher costs for breaches above 10 million records.')

  return {
    supported: true,
    sector,
    size,
    scenario,
    scenarioLabel: SCENARIOS[scenario].label,
    scenarioNote: SCENARIOS[scenario].note,
    inputs: merged,
    tiers,
    whatIfTiers: target,
    current,
    whatIf,
    change: {
      costPct: pctChange(current.costPerIncident.central, whatIf.costPerIncident.central),
      annualPct: current.annualLoss ? pctChange(current.annualLoss.central, whatIf.annualLoss.central) : null,
    },
    warnings,
    sources: Object.entries(SIM_SOURCES).filter(([k]) => k !== 'ASSUMPTION').map(([key, s]) => ({ key, ...s })),
  }
}

// Compact figures passed to the executive briefing
export function simulationSummary(result) {
  if (!result?.supported) return null
  const useAnnual = !!result.current.annualLoss
  const cur = useAnnual ? result.current.annualLoss : result.current.costPerIncident
  const imp = useAnnual ? result.whatIf.annualLoss : result.whatIf.costPerIncident
  return {
    scenario: result.scenario,
    measure: useAnnual ? 'annualLoss' : 'costPerIncident',
    currentLossUSDm: cur.central,
    improvedLossUSDm: imp.central,
    lowUSDm: cur.low,
    highUSDm: cur.high,
  }
}
