// Small attribution line for briefings drafted by the AI model; template briefings carry no label
export function briefingLabel(result) {
  if (!result || result.source !== 'ai') return ''
  const when = new Date(result.generatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
  return `Drafted with Claude (${result.model}), ${when}.`
}
