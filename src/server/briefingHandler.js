// Server-side handler for the executive briefing (runs in the Netlify Function, never in the browser)
import {
  buildBriefingInput, buildPrompt, parseBriefing, templateBriefing, DEFAULT_MODEL,
} from '../utils/briefing.js'

export const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
export const MAX_BODY_BYTES = 4096
export const AI_TIMEOUT_MS = 20000

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
})

// Confirms the caller is a signed-in user of this app; the token is not forwarded anywhere else
async function verifyUser(req, env, fetchImpl) {
  const auth = req.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  const url = env('SUPABASE_URL')
  const anon = env('SUPABASE_ANON_KEY')
  if (!token || !url || !anon) return false
  try {
    const res = await fetchImpl(`${url.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { apikey: anon, authorization: `Bearer ${token}` },
    })
    return res.ok
  } catch {
    return false
  }
}

async function callClaude(input, env, fetchImpl) {
  const key = env('ANTHROPIC_API_KEY')
  const model = env('ANTHROPIC_MODEL') || DEFAULT_MODEL
  if (!key) return { error: 'not-configured', model }

  const { system, user } = buildPrompt(input)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS)
  try {
    const res = await fetchImpl(ANTHROPIC_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model, max_tokens: 1200, system, messages: [{ role: 'user', content: user }] }),
    })
    if (!res.ok) return { error: `api-${res.status}`, model }
    const data = await res.json()
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('')
    const briefing = parseBriefing(text)
    if (!briefing) return { error: 'invalid-output', model }
    return { briefing, model: data.model || model }
  } catch (e) {
    return { error: e.name === 'AbortError' ? 'timeout' : 'network', model }
  } finally {
    clearTimeout(timer)
  }
}

export async function handleBriefing(req, { env, fetchImpl = fetch, now = () => new Date() }) {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' })

  const raw = await req.text()
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: 'Request too large' })

  if (!(await verifyUser(req, env, fetchImpl))) return json(401, { error: 'Sign in to generate a briefing' })

  let body
  try { body = JSON.parse(raw) } catch { return json(400, { error: 'Invalid JSON' }) }
  const allowed = ['sector', 'answers', 'simulation']
  if (!body || typeof body !== 'object' || Object.keys(body).some(k => !allowed.includes(k))) {
    return json(400, { error: 'Unexpected fields' })
  }

  const input = buildBriefingInput(body.sector, body.answers, body.simulation ?? null)
  if (!input) return json(400, { error: 'Invalid assessment data' })

  const generatedAt = now().toISOString()
  if (input.topRisks.length === 0 && input.readiness.every(r => r.criticalGaps === 0)) {
    return json(200, { source: 'template', reason: 'no-risks', generatedAt, briefing: templateBriefing(input) })
  }

  const ai = await callClaude(input, env, fetchImpl)
  if (ai.briefing) return json(200, { source: 'ai', model: ai.model, generatedAt, briefing: ai.briefing })
  return json(200, { source: 'template', reason: ai.error, generatedAt, briefing: templateBriefing(input) })
}
