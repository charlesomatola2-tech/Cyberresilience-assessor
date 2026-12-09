import { useEffect, useMemo, useState } from 'react'
import { FUNCTIONS } from '../data/questions.js'
import { SCENARIOS, SCALE_FACTORS, SIM_SOURCES, IMPACT_BY_TIER, LIKELIHOOD_BY_TIER, RANGE, UK_SURVEY_RANSOMWARE_RATE } from '../data/simulatorAssumptions.js'
import { simulate, defaultInputs, currentTiers } from '../utils/simulator.js'
import { SECTOR_RISK_PROFILES } from '../data/sectorRiskProfiles.js'

const money = v => `$${v.toFixed(2)}M`
const cap = s => s.charAt(0).toUpperCase() + s.slice(1)
const pct = v => `${Math.round(v * 1000) / 10}%`

function Range({ label, r, color, max }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div className="flex-between" style={{ fontSize: 12, marginBottom: 4 }}>
        <span style={{ fontWeight: 700, color: 'var(--dark)' }}>{label}</span>
        <span style={{ color: 'var(--grey)' }}>{money(r.low)} to {money(r.high)}</span>
      </div>
      <div style={{ position: 'relative', height: 14, background: 'var(--card-bg)', borderRadius: 7 }}>
        <div style={{ position: 'absolute', left: `${(r.low / max) * 100}%`, width: `${((r.high - r.low) / max) * 100}%`, top: 5, height: 4, background: color, opacity: 0.3, borderRadius: 2 }} />
        <div style={{ position: 'absolute', left: 0, width: `${(r.central / max) * 100}%`, top: 0, height: 14, background: color, borderRadius: 7, opacity: 0.85 }} />
      </div>
      <div style={{ fontSize: 18, fontWeight: 800, color, marginTop: 4 }}>{money(r.central)}</div>
    </div>
  )
}

function NumberField({ label, value, onChange, step = 0.01, min = 0, max, suffix, note }) {
  return (
    <label style={{ display: 'block', fontSize: 12, color: 'var(--grey)', marginBottom: 10 }}>
      <span style={{ display: 'block', fontWeight: 600, color: 'var(--dark)', marginBottom: 3 }}>{label}</span>
      <input type="number" value={value ?? ''} step={step} min={min} max={max}
        onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))}
        style={{ width: 110, padding: '5px 8px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13 }} />
      {suffix && <span style={{ marginLeft: 6 }}>{suffix}</span>}
      {note && <span style={{ display: 'block', fontSize: 11, marginTop: 3 }}>{note}</span>}
    </label>
  )
}

function cite(key) {
  const s = SIM_SOURCES[key]
  if (!s) return null
  return s.url ? <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'var(--grey)' }}>{s.ref.split(' (')[0]} ({s.ref.match(/\((\d{4})\)/)?.[1]})</a> : 'Assumption'
}

export default function CostSimulator({ profile, answers, onResult }) {
  const tiers = useMemo(() => currentTiers(answers), [answers])
  const [scenario, setScenario] = useState('ransomware')
  const [inputs, setInputs] = useState(() => defaultInputs(profile.sector, profile.size, 'ransomware'))
  const [target, setTarget] = useState(tiers)
  const [showAssumptions, setShowAssumptions] = useState(false)

  const result = useMemo(
    () => simulate({ sector: profile.sector, size: profile.size, answers, whatIfTiers: target, inputs }),
    [profile.sector, profile.size, answers, target, inputs],
  )

  useEffect(() => { if (onResult) onResult(result) }, [result, onResult])

  if (!SECTOR_RISK_PROFILES[profile.sector]) return null

  const changeScenario = sc => {
    setScenario(sc)
    setInputs(defaultInputs(profile.sector, profile.size, sc))
  }
  const set = patch => setInputs(prev => ({ ...prev, ...patch }))
  const sc = SCENARIOS[scenario]
  const relevant = [...new Set([...sc.likelihoodFunctions, ...sc.impactFunctions])]
  const prov = inputs.provenance

  if (!result.supported) {
    return (
      <div className="card">
        <div className="section-label">Breach Cost Simulator</div>
        <p style={{ fontSize: 13, color: '#dc2626' }}>One of the assumptions is out of range. Reset the assumptions to continue.</p>
        <button className="btn-outline" onClick={() => changeScenario(scenario)}>Reset assumptions</button>
      </div>
    )
  }

  const showAnnual = !!result.current.annualLoss
  const a = showAnnual ? result.current.annualLoss : result.current.costPerIncident
  const b = showAnnual ? result.whatIf.annualLoss : result.whatIf.costPerIncident
  const max = Math.max(a.high, b.high) * 1.05
  const change = showAnnual ? result.change.annualPct : result.change.costPct

  return (
    <div className="card">
      <div className="section-label" style={{ marginBottom: 4 }}>Breach Cost Simulator</div>
      <h2 className="h2" style={{ marginBottom: 6 }}>What could an incident cost, and what would improvement save?</h2>
      <p className="sub" style={{ fontSize: 13, marginBottom: 14 }}>
        Indicative estimates, not predictions. They combine published averages with your maturity tiers, and every
        assumption can be changed below. Figures are in US dollars, as in the sources.
      </p>

      <div className="flex-center gap-8" style={{ flexWrap: 'wrap', marginBottom: 14 }}>
        {Object.entries(SCENARIOS).map(([key, s]) => (
          <button key={key} className={scenario === key ? 'btn' : 'btn-outline'} style={{ padding: '6px 14px', fontSize: 12 }}
            onClick={() => changeScenario(key)}>{s.label}</button>
        ))}
        {scenario === 'dataBreach' && (
          <select value={inputs.scale} onChange={e => set({ scale: e.target.value })}
            style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}>
            {Object.entries(SCALE_FACTORS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
        <div>
          <div className="fin-item-label">{showAnnual ? 'Expected loss per year' : 'Cost of one incident'}</div>
          <Range label="Current maturity" r={a} color="#dc2626" max={max} />
          <Range label="After improvements" r={b} color="#16a34a" max={max} />
          <div style={{ fontSize: 13, color: 'var(--mid)' }}>
            {change < 0 ? `About ${Math.abs(change)}% lower with the improvements selected.` : 'Choose higher tiers on the right to see the effect of improvement.'}
          </div>
          {showAnnual && (
            <div style={{ fontSize: 12, color: 'var(--grey)', marginTop: 6 }}>
              Likelihood per year: {pct(result.current.likelihood)} now, {pct(result.whatIf.likelihood)} after.
              Cost of one incident: {money(result.current.costPerIncident.central)} now, {money(result.whatIf.costPerIncident.central)} after.
            </div>
          )}
          <div style={{ fontSize: 11, color: 'var(--light)', marginTop: 6 }}>{sc.note}</div>
        </div>

        <div>
          <div className="flex-between" style={{ marginBottom: 6 }}>
            <div className="fin-item-label" style={{ margin: 0 }}>Improve these functions</div>
            <div className="flex-center gap-8">
              <button className="btn-outline" style={{ padding: '3px 10px', fontSize: 11 }}
                onClick={() => setTarget(Object.fromEntries(Object.entries(tiers).map(([k, t]) => [k, Math.max(t, 3)])))}>All to Tier 3</button>
              <button className="btn-outline" style={{ padding: '3px 10px', fontSize: 11 }} onClick={() => setTarget(tiers)}>Reset</button>
            </div>
          </div>
          {FUNCTIONS.filter(f => relevant.includes(f.key)).map(f => (
            <div key={f.key} className="flex-between" style={{ fontSize: 13, padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <span>{f.name} <span style={{ color: 'var(--light)', fontSize: 11 }}>now Tier {tiers[f.key]}</span></span>
              <select value={target[f.key]} onChange={e => setTarget(t => ({ ...t, [f.key]: Number(e.target.value) }))}
                style={{ padding: '3px 6px', border: '1px solid var(--border)', borderRadius: 6 }}>
                {[1, 2, 3, 4].map(t => <option key={t} value={t}>Tier {t}</option>)}
              </select>
            </div>
          ))}
          <div style={{ fontSize: 11, color: 'var(--light)', marginTop: 6 }}>
            {sc.likelihoodFunctions.join(', ')} change the likelihood; {sc.impactFunctions.join(', ')} change the cost.
          </div>
        </div>
      </div>

      {result.warnings.map(w => (
        <div key={w} style={{ fontSize: 12, color: '#92400e', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 6, padding: '6px 10px', marginTop: 10 }}>{w}</div>
      ))}

      <button className="btn-outline" onClick={() => setShowAssumptions(v => !v)} style={{ marginTop: 14, padding: '6px 14px', fontSize: 12 }}>
        {showAssumptions ? 'Hide assumptions' : 'Show and change assumptions'}
      </button>

      {showAssumptions && (
        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <div>
            <NumberField label="Cost of one incident at Tier 2" value={inputs.baseCostUSDm} suffix="US$ million"
              onChange={v => set({ baseCostUSDm: v })} note={<>{cap(prov.cost.basis)}: {cite(prov.cost.source)}</>} />
            <NumberField label="Annual likelihood at Tier 2" value={inputs.baseLikelihood == null ? null : Math.round(inputs.baseLikelihood * 1000) / 10}
              step={0.5} max={100} suffix="%" onChange={v => set({ baseLikelihood: v == null ? null : v / 100 })}
              note={<>{cap(prov.likelihood.basis)}: {cite(prov.likelihood.source)}</>} />
            {scenario === 'ransomware' && (
              <button className="btn-outline" style={{ padding: '3px 10px', fontSize: 11, marginBottom: 10 }}
                onClick={() => set({ baseLikelihood: UK_SURVEY_RANSOMWARE_RATE })}>Use UK survey rate (1%)</button>
            )}
            <NumberField label="Organisation size factor" value={inputs.sizeFactor} onChange={v => set({ sizeFactor: v })}
              note={<>{cap(prov.size.basis)}: {cite(prov.size.source)}</>} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--dark)', marginBottom: 4 }}>Cost multiplier by tier</div>
            <div className="flex-center gap-8" style={{ marginBottom: 4 }}>
              {[1, 2, 3, 4].map(t => (
                <input key={t} type="number" step={0.01} value={inputs.impactByTier[t]} aria-label={`Cost multiplier Tier ${t}`}
                  onChange={e => set({ impactByTier: { ...inputs.impactByTier, [t]: Number(e.target.value) } })}
                  style={{ width: 58, padding: '4px 6px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
              ))}
            </div>
            <div style={{ fontSize: 11, color: 'var(--grey)', marginBottom: 10 }}>Tiers 1 to 4, {IMPACT_BY_TIER.basis}: {cite(IMPACT_BY_TIER.source)}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--dark)', marginBottom: 4 }}>Likelihood multiplier by tier</div>
            <div className="flex-center gap-8" style={{ marginBottom: 4 }}>
              {[1, 2, 3, 4].map(t => (
                <input key={t} type="number" step={0.05} value={inputs.likelihoodByTier[t]} aria-label={`Likelihood multiplier Tier ${t}`}
                  onChange={e => set({ likelihoodByTier: { ...inputs.likelihoodByTier, [t]: Number(e.target.value) } })}
                  style={{ width: 58, padding: '4px 6px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
              ))}
            </div>
            <div style={{ fontSize: 11, color: 'var(--grey)', marginBottom: 10 }}>Tiers 1 to 4. Assumption: {LIKELIHOOD_BY_TIER.basis}.</div>
            <NumberField label="Range: low and high multipliers" value={inputs.rangeLow} step={0.1} max={1} onChange={v => set({ rangeLow: v })} />
            <NumberField label="" value={inputs.rangeHigh} step={0.1} min={1} onChange={v => set({ rangeHigh: v })}
              note={`Assumption: ${RANGE.basis}.`} />
            <button className="btn-outline" style={{ padding: '3px 10px', fontSize: 11 }} onClick={() => changeScenario(scenario)}>Reset assumptions</button>
          </div>
        </div>
      )}

      <div className="cite-note">
        Expected loss per year = annual likelihood × cost of one incident. Likelihood = the Tier 2 rate × the average
        likelihood multiplier of {sc.likelihoodFunctions.join(', ')}; cost = the Tier 2 cost × size factor × the average cost
        multiplier of {sc.impactFunctions.join(', ')}. Based on published averages, so it cannot capture very large incidents:
        the five case-study breaches cost far more than these estimates.
      </div>
    </div>
  )
}
