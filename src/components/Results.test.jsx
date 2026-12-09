import { it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import Results from './Results.jsx'
import { FUNCTIONS, QUESTIONS } from '../data/questions.js'

it('U15 shows sector case studies with their scores beside the user score', () => {
  const answers = {}
  for (const fn of FUNCTIONS) { answers[fn.key] = {}; for (const q of QUESTIONS[fn.key]) answers[fn.key][q.id] = 2 }
  const html = renderToString(<Results profile={{ orgName: 'Test Ltd', sector: 'Finance', size: 'Medium' }} answers={answers} onRestart={() => {}} userId={null} />)
  const text = html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')

  expect(text).toContain('Equifax (2017): $1.4B')
  expect(text).toContain('Retrospective NIST CSF 2.0 score 8/24 (Partial)')
  expect(text).toContain('Your score: 12/24')
})

it('U16 shows the Prioritised Risks panel with sector-specific ranking', () => {
  const answers = {}
  for (const fn of FUNCTIONS) { answers[fn.key] = {}; for (const q of QUESTIONS[fn.key]) answers[fn.key][q.id] = 2 }
  const html = renderToString(<Results profile={{ orgName: 'Clinic Ltd', sector: 'Healthcare', size: 'Medium' }} answers={answers} onRestart={() => {}} userId={null} />)
  const text = html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')

  expect(text).toContain('Prioritised Risks')
  expect(text).toContain('What to fix first in Healthcare')
  expect(text).toContain('6 High')
  expect(text).toContain('electronic patient records')
})

it('U17 shows the Regulatory Readiness panel with the reworded disclaimer', () => {
  const answers = {}
  for (const fn of FUNCTIONS) { answers[fn.key] = {}; for (const q of QUESTIONS[fn.key]) answers[fn.key][q.id] = 2 }
  const html = renderToString(<Results profile={{ orgName: 'Shop Ltd', sector: 'Retail', size: 'Small' }} answers={answers} onRestart={() => {}} userId={null} />)
  const text = html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')

  expect(text).toContain('Regulatory Readiness')
  expect(text).toContain('Indicative readiness only, based on self-assessment.')
  expect(text).toContain('PCI DSS v4.0.1')
  expect(text).not.toContain('is required to determine actual regulatory status')
})
