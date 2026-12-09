// Netlify Function: POST /api/briefing
import { handleBriefing } from '../../src/server/briefingHandler.js'

const env = name => (globalThis.Netlify?.env?.get(name)) ?? process.env[name]

export default async (req) => handleBriefing(req, { env })

export const config = { path: '/api/briefing', method: 'POST' }
