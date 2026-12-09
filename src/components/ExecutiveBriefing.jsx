import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { buildBriefingInput, templateBriefing } from '../utils/briefing.js'
import { simulationSummary } from '../utils/simulator.js'
import { briefingLabel } from '../utils/briefingLabel.js'

export { briefingLabel }

export const BRIEFING_ENDPOINT = '/api/briefing'

export async function requestBriefing(sector, answers, { fetchImpl = fetch, getToken, simulation = null } = {}) {
  const local = reason => {
    const input = buildBriefingInput(sector, answers, simulation)
    return input ? { source: 'template', reason, generatedAt: new Date().toISOString(), briefing: templateBriefing(input) } : null
  }
  try {
    const token = getToken ? await getToken() : (await supabase.auth.getSession()).data.session?.access_token
    const res = await fetchImpl(BRIEFING_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token || ''}` },
      body: JSON.stringify(simulation ? { sector, answers, simulation } : { sector, answers }),
    })
    if (!res.ok) return local('offline')
    const data = await res.json()
    return data?.briefing ? data : local('offline')
  } catch {
    return local('offline')
  }
}

export function BriefingBody({ result }) {
  const { briefing } = result
  return (
    <div>
      {briefing.decisions.length > 0 && (
        <>
          <div className="fin-item-label">Top decisions</div>
          <ol style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, color: 'var(--mid)', lineHeight: 1.6 }}>
            {briefing.decisions.map((d, i) => (
              <li key={i} style={{ marginBottom: 8 }}>
                <strong style={{ color: 'var(--dark)' }}>{d.title}.</strong> {d.why}
                <div style={{ fontSize: 12, color: 'var(--grey)' }}>First step: {d.firstStep}</div>
              </li>
            ))}
          </ol>
        </>
      )}

      <div className="fin-item-label">Business impact</div>
      <p style={{ fontSize: 13, color: 'var(--mid)', lineHeight: 1.6, margin: '0 0 12px' }}>{briefing.businessImpact}</p>

      <div className="fin-item-label">What to do first</div>
      <p style={{ fontSize: 13, color: 'var(--dark)', fontWeight: 600, lineHeight: 1.6, margin: 0 }}>{briefing.doFirst}</p>
      {briefingLabel(result) && (
        <div style={{ fontSize: 10, color: 'var(--light)', marginTop: 12 }}>{briefingLabel(result)}</div>
      )}
    </div>
  )
}

export default function ExecutiveBriefing({ profile, answers, simulation, result, onResult }) {
  const [loading, setLoading] = useState(false)
  if (!buildBriefingInput(profile.sector, answers)) return null

  const generate = async () => {
    setLoading(true)
    onResult(await requestBriefing(profile.sector, answers, { simulation: simulationSummary(simulation) }))
    setLoading(false)
  }

  return (
    <div className="card">
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 6 }}>
        <div>
          <div className="section-label" style={{ marginBottom: 4 }}>Executive Briefing</div>
          <h2 className="h2">Decisions for managers</h2>
        </div>
        <button className="btn" onClick={generate} disabled={loading}>
          {loading ? 'Generating…' : result ? 'Regenerate briefing' : 'Generate briefing'}
        </button>
      </div>
      <p className="sub" style={{ fontSize: 13, marginBottom: result ? 14 : 0 }}>
        A plain-English summary of the results below. Your organisation name and account details are never shared.
      </p>
      {result && <BriefingBody result={result} />}
    </div>
  )
}
