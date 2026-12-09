import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { getAllScores, getTotalScore, getOverallTier } from './scoring.js'
import { FINANCIAL_DATA, GLOBAL_BENCHMARKS } from '../data/financial.js'
import { RECOMMENDATIONS, TIER_META } from '../data/recommendations.js'
import { prioritiseRisks, MAX_PRIORITY, PRIORITY_BANDS } from './prioritise.js'
import { assessReadiness, READINESS_CAP } from './readiness.js'
import { briefingLabel } from './briefingLabel.js'
import { simulate } from './simulator.js'

const NAVY   = [26, 58, 92]
const BLUE   = [37, 99, 235]
const DARK   = [30, 41, 59]
const GREY   = [100, 116, 139]
const LIGHT  = [241, 245, 249]
const WHITE  = [255, 255, 255]
const RED    = [220, 38, 38]
const AMBER  = [217, 119, 6]
const GREEN  = [22, 163, 74]

const LABEL_RGB = { High: RED, Medium: AMBER, Low: BLUE }
const RAG_RGB = { red: RED, amber: AMBER, green: GREEN }

function tierColor(t) {
  if (t === 1) return RED
  if (t === 2) return AMBER
  if (t === 3) return BLUE
  return GREEN
}

export function generatePDFReport(profile, answers, { save = true, briefing = null, simulation = null } = {}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const scores = getAllScores(answers)
  const total  = getTotalScore(answers)
  const overall = getOverallTier(answers)
  const fin = FINANCIAL_DATA[profile.sector] || {}
  const needsWork = scores.filter(s => s.rounded < 3)
  const W = doc.internal.pageSize.getWidth()
  let y = 0

  // ── HEADER ──────────────────────────────────
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, W, 42, 'F')

  doc.setTextColor(...WHITE)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('CyberResilience Assessor', 14, 16)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('NIST CSF 2.0 Cybersecurity Maturity Assessment Report', 14, 24)

  doc.setFontSize(8)
  doc.text(`Generated: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}`, 14, 32)

  // Score badge
  const scoreTxt = `${total}/24`
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(scoreTxt, W - 14, 18, { align: 'right' })
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text('Overall Maturity Score', W - 14, 26, { align: 'right' })

  const tc = tierColor(Math.round(total / scores.length))
  doc.setTextColor(...tc)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text(overall.label, W - 14, 34, { align: 'right' })

  y = 52

  // ── ORGANISATION INFO ────────────────────────
  doc.setFillColor(...LIGHT)
  doc.rect(0, y - 4, W, 22, 'F')
  doc.setTextColor(...DARK)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text(profile.orgName, 14, y + 4)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...GREY)
  doc.text(`Sector: ${profile.sector}  ·  Size: ${profile.size}`, 14, y + 11)
  y += 28

  // ── EXECUTIVE BRIEFING ───────────────────────
  if (briefing?.briefing) {
    const b = briefing.briefing
    const line = (text, o = {}) => {
      doc.setFont('helvetica', o.bold ? 'bold' : 'normal')
      doc.setFontSize(o.size || 8)
      doc.setTextColor(...(o.color || DARK))
      const lines = doc.splitTextToSize(text, W - 34 - (o.indent || 0))
      doc.text(lines, 17 + (o.indent || 0), y)
      y += lines.length * 3.8 + (o.after ?? 1)
    }
    doc.setTextColor(...NAVY)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Executive Briefing', 14, y)
    y += 6
    b.decisions.forEach((d, i) => {
      line(`${i + 1}. ${d.title}. ${d.why}`, { bold: false, after: 0.5 })
      line(`First step: ${d.firstStep}`, { color: GREY, indent: 4, after: 2 })
    })
    line(`Business impact: ${b.businessImpact}`, { after: 1.5 })
    line(`What to do first: ${b.doFirst}`, { bold: true, after: 2 })
    if (briefingLabel(briefing)) line(briefingLabel(briefing), { color: GREY, size: 6.5, after: 0 })
    y += 6
    if (y > 200) { doc.addPage(); y = 20 }
  }

  // ── FUNCTION SCORES TABLE ────────────────────
  doc.setTextColor(...NAVY)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('1. Maturity Scores by NIST CSF 2.0 Function', 14, y)
  y += 6

  autoTable(doc, {
    startY: y,
    head: [['Function', 'Category', 'Score', 'Tier', 'Classification']],
    body: scores.map(s => [
      s.key,
      s.name,
      `${s.rounded} / 4`,
      `Tier ${s.rounded}`,
      s.tier.label,
    ]),
    headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: DARK },
    alternateRowStyles: { fillColor: LIGHT },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 20 },
      1: { cellWidth: 30 },
      2: { cellWidth: 22, halign: 'center' },
      3: { cellWidth: 22, halign: 'center' },
      4: { cellWidth: 'auto' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const score = scores[data.row.index]?.rounded || 0
        const c = tierColor(score)
        data.cell.styles.textColor = c
        data.cell.styles.fontStyle = 'bold'
      }
    },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 12

  // ── PRIORITISED RISKS ────────────────────────
  const pr = prioritiseRisks(answers, profile.sector)
  if (pr.supported && pr.items.length > 0) {
    if (y > 230) { doc.addPage(); y = 20 }
    doc.setTextColor(...NAVY)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(`2. Prioritised Risks — ${profile.sector} Sector`, 14, y)
    y += 5

    doc.setTextColor(...GREY)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    const intro = doc.splitTextToSize(
      `Priority = maturity gap (4 minus answered tier) x sector weight (1-3) x asset criticality (1-3), out of ${MAX_PRIORITY}. ` +
      `High >= ${PRIORITY_BANDS.high}, Medium ${PRIORITY_BANDS.medium}-${PRIORITY_BANDS.high - 1}, Low < ${PRIORITY_BANDS.medium}. ` +
      `${pr.counts.High} High, ${pr.counts.Medium} Medium, ${pr.counts.Low} Low.`,
      W - 28,
    )
    doc.text(intro, 14, y + 3)
    y += intro.length * 4 + 4

    autoTable(doc, {
      startY: y,
      head: [['#', 'Priority', 'Practice', 'Score', 'Why this ranks here']],
      body: pr.items.map(it => [
        it.rank,
        it.label,
        `${it.id} · ${it.categoryName} (${it.category})\nAnswered Tier ${it.tier}`,
        `${it.priorityScore}/${MAX_PRIORITY}`,
        it.why,
      ]),
      headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7, textColor: DARK, valign: 'top' },
      alternateRowStyles: { fillColor: LIGHT },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 16, fontStyle: 'bold' },
        2: { cellWidth: 42 },
        3: { cellWidth: 14, halign: 'center' },
        4: { cellWidth: 'auto' },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 1) {
          data.cell.styles.textColor = LABEL_RGB[pr.items[data.row.index]?.label] || DARK
        }
      },
      rowPageBreak: 'avoid',
      margin: { left: 14, right: 14, top: 16, bottom: 24 },
    })
    y = doc.lastAutoTable.finalY + 5

    doc.setTextColor(...GREY)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'italic')
    const prSrc = doc.splitTextToSize(`Weights and asset criticality based on: ${pr.sources.map(s => s.ref).join('  ·  ')}`, W - 28)
    if (y + prSrc.length * 3.5 > 270) { doc.addPage(); y = 20 }
    doc.text(prSrc, 14, y)
    y += prSrc.length * 3.5 + 10
  }

  // ── REGULATORY READINESS ─────────────────────
  const rd = assessReadiness(answers, profile.sector)
  if (rd.supported) {
    if (y > 200) { doc.addPage(); y = 20 }
    doc.setTextColor(...NAVY)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(`3. Regulatory Readiness — ${profile.sector} Sector`, 14, y)
    y += 5

    const disc = doc.splitTextToSize(rd.disclaimer, W - 34)
    doc.setFillColor(255, 251, 235)
    doc.rect(14, y, W - 28, disc.length * 4 + 5, 'F')
    doc.setTextColor(146, 64, 14)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.text(disc, 17, y + 5)
    y += disc.length * 4 + 9

    const byId = Object.fromEntries(rd.regulations.map(r => [r.id, r]))
    autoTable(doc, {
      startY: y,
      head: [['#', 'Regulation', 'Readiness', 'Rating', 'Critical gaps', 'Who to engage']],
      body: rd.plan.map(p => {
        const r = byId[p.id]
        return [p.priority, `${r.name}\n${r.applies === 'likely' ? 'Likely to apply' : 'Applies only if in scope'}`, `${r.percent}%`, r.ratingLabel, String(r.criticalGapCount), r.assessor]
      }),
      headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7, textColor: DARK, valign: 'top' },
      alternateRowStyles: { fillColor: LIGHT },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 34, fontStyle: 'bold' },
        2: { cellWidth: 18, halign: 'center' },
        3: { cellWidth: 24, fontStyle: 'bold' },
        4: { cellWidth: 16, halign: 'center' },
        5: { cellWidth: 'auto' },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && (data.column.index === 2 || data.column.index === 3)) {
          const r = byId[rd.plan[data.row.index]?.id]
          data.cell.styles.textColor = RAG_RGB[r?.rating] || DARK
        }
      },
      rowPageBreak: 'avoid',
      margin: { left: 14, right: 14, top: 16, bottom: 24 },
    })
    y = doc.lastAutoTable.finalY + 8

    const para = (text, opts = {}) => {
      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal')
      doc.setFontSize(opts.size || 8)
      doc.setTextColor(...(opts.color || DARK))
      const lines = doc.splitTextToSize(text, W - 28 - (opts.indent || 0))
      const keep = opts.bold ? 8 : 0
      if (y + lines.length * 3.8 + keep > 268) { doc.addPage(); y = 20 }
      doc.text(lines, 14 + (opts.indent || 0), y)
      y += lines.length * 3.8 + (opts.after ?? 1)
    }

    rd.plan.forEach(p => {
      const r = byId[p.id]
      if (y > 240) { doc.addPage(); y = 20 }
      para(`${p.priority}. ${r.name} — ${r.percent}% indicative readiness (${r.ratingLabel})`, { bold: true, size: 9, color: RAG_RGB[r.rating], after: 2 })
      if (r.gaps.length) {
        para('Top gaps:', { bold: true })
        r.gaps.forEach(g => {
          const refs = g.clauses.map(c => `${c.ref} ${c.title}`).join('; ')
          para(`${g.critical ? '[Critical] ' : ''}${refs} — ${g.id}, answered Tier ${g.tier}`, { indent: 3 })
        })
      }
      para('Evidence a qualified assessor will ask for:', { bold: true })
      r.evidence.forEach(e => para(`• ${e}`, { indent: 3 }))
      para('Next steps:', { bold: true })
      r.nextSteps.forEach((st, i) => para(`${i + 1}. ${st}`, { indent: 3 }))
      para(`Source: ${r.source.ref}`, { color: GREY, size: 7, after: 6 })
    })

    para(`Readiness is an evidence-weighted average of the mapped answers, capped at ${READINESS_CAP}% because a self-assessment cannot verify evidence.`, { color: GREY, size: 7, after: 10 })
  }

  // ── BREACH COST SIMULATION ───────────────────
  const sim = simulation?.supported ? simulation : simulate({ sector: profile.sector, size: profile.size, answers })
  if (sim.supported) {
    if (y > 210) { doc.addPage(); y = 20 }
    doc.setTextColor(...NAVY)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(`4. Breach Cost Simulation — ${sim.scenarioLabel} (indicative)`, 14, y)
    y += 5
    doc.setTextColor(...GREY)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    const intro = doc.splitTextToSize('Indicative estimates, not predictions. Figures in US$ millions, combining published averages with the maturity tiers. Every assumption is listed below.', W - 28)
    doc.text(intro, 14, y + 3)
    y += intro.length * 4 + 4

    const m = v => `$${v.toFixed(2)}M`
    const rowsFor = est => [
      est.annualLoss ? `${m(est.annualLoss.central)} (${m(est.annualLoss.low)} to ${m(est.annualLoss.high)})` : 'Not set',
      `${m(est.costPerIncident.central)} (${m(est.costPerIncident.low)} to ${m(est.costPerIncident.high)})`,
      est.likelihood == null ? 'Not set' : `${Math.round(est.likelihood * 1000) / 10}%`,
    ]
    const tierText = t => Object.entries(t).map(([k, v]) => `${k} ${v}`).join(', ')
    autoTable(doc, {
      startY: y,
      head: [['', 'Expected loss per year', 'Cost of one incident', 'Likelihood per year', 'Tiers used']],
      body: [
        ['Current maturity', ...rowsFor(sim.current), tierText(sim.tiers)],
        ['After improvements', ...rowsFor(sim.whatIf), tierText(sim.whatIfTiers)],
      ],
      headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5, textColor: DARK, valign: 'top' },
      columnStyles: { 0: { cellWidth: 28, fontStyle: 'bold' }, 1: { cellWidth: 40 }, 2: { cellWidth: 40 }, 3: { cellWidth: 22 }, 4: { cellWidth: 'auto' } },
      rowPageBreak: 'avoid',
      margin: { left: 14, right: 14, top: 16, bottom: 24 },
    })
    y = doc.lastAutoTable.finalY + 5

    const inp = sim.inputs
    const notes = [
      `Formula: expected loss per year = annual likelihood x cost of one incident. ${sim.scenarioNote}`,
      `Tier 2 cost of one incident: ${m(inp.baseCostUSDm)} (${inp.provenance.cost.basis}). Tier 2 annual likelihood: ${inp.baseLikelihood == null ? 'not set' : `${Math.round(inp.baseLikelihood * 1000) / 10}%`} (${inp.provenance.likelihood.basis}). Size factor: ${inp.sizeFactor}.`,
      `Cost multipliers by tier 1-4: ${[1, 2, 3, 4].map(t => inp.impactByTier[t]).join(', ')} (calibrated to IBM 2024 paired comparisons). Likelihood multipliers: ${[1, 2, 3, 4].map(t => inp.likelihoodByTier[t]).join(', ')} (assumption). Range: x${inp.rangeLow} to x${inp.rangeHigh} (assumption).`,
      ...sim.warnings,
      `Sources: ${sim.sources.map(s => s.short).join('; ')}.`,
    ]
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(...GREY)
    notes.forEach(n => {
      const lines = doc.splitTextToSize(n, W - 28)
      if (y + lines.length * 3.5 > 268) { doc.addPage(); y = 20 }
      doc.text(lines, 14, y)
      y += lines.length * 3.5 + 1.5
    })
    y += 8
  }

  // ── FINANCIAL RISK ───────────────────────────
  if (fin.avgBreachCost) {
    if (y > 200) { doc.addPage(); y = 20 }
    doc.setTextColor(...NAVY)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(`5. Financial Risk Profile — ${profile.sector} Sector`, 14, y)
    y += 6

    doc.setFillColor(254, 242, 242)
    doc.rect(14, y, W - 28, 18, 'F')
    doc.setTextColor(...RED)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text(fin.avgBreachCost, W / 2, y + 11, { align: 'center' })
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text('Average Sector Breach Cost  ·  IBM Security (2024)', W / 2, y + 16, { align: 'center' })
    y += 24

    autoTable(doc, {
      startY: y,
      head: [['Metric', 'Value']],
      body: [
        ['Average time to identify (all sectors)', `${fin.avgDetectionDays} days`],
        ['Regulatory Fine Range', fin.regulatoryFineRange],
        ['Common Attack Vectors', fin.commonAttackVectors],
        ['Typical Recovery Time', fin.typicalRecoveryTime],
        ['Global Average Breach Cost (2024)', GLOBAL_BENCHMARKS.avgGlobalBreachCost],
      ],
      headStyles: { fillColor: NAVY, textColor: WHITE, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 9, textColor: DARK },
      alternateRowStyles: { fillColor: LIGHT },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 70 },
        1: { cellWidth: 'auto' },
      },
      margin: { left: 14, right: 14 },
    })

    y = doc.lastAutoTable.finalY + 8

    doc.setTextColor(...GREY)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'italic')
    const src = fin.sources?.join('  ·  ') || 'IBM Security (2024); Verizon DBIR (2025); ENISA (2024)'
    const srcLines = doc.splitTextToSize(`Sources: ${src}`, W - 28)
    doc.text(srcLines, 14, y)
    y += srcLines.length * 4 + 8
  }

  // ── RECOMMENDATIONS ──────────────────────────
  if (needsWork.length > 0) {
    if (y > 220) { doc.addPage(); y = 20 }

    doc.setTextColor(...NAVY)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('6. Priority Recommendations', 14, y)
    y += 4

    doc.setTextColor(...GREY)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text('Functions scoring below Tier 3 (Repeatable) require priority attention.', 14, y + 4)
    y += 10

    needsWork.forEach(s => {
      if (y > 250) { doc.addPage(); y = 20 }
      const rec = RECOMMENDATIONS[s.key]?.[Math.min(s.rounded, 2)] || ''
      const tc = tierColor(s.rounded)

      doc.setFillColor(245, 245, 250)
      doc.rect(14, y, W - 28, 6, 'F')
      doc.setTextColor(...tc)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.text(`${s.name}  (${s.key})  —  Tier ${s.rounded}: ${s.tier.label}`, 17, y + 4)
      y += 8

      const recLines = doc.splitTextToSize(rec, W - 28)
      doc.setTextColor(...DARK)
      doc.setFontSize(8)
      doc.setFont('helvetica', 'normal')
      doc.text(recLines, 14, y)
      y += recLines.length * 4 + 8
    })
  }

  // ── FOOTER ──────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setDrawColor(...NAVY)
    doc.setLineWidth(0.5)
    doc.line(14, 280, W - 14, 280)
    doc.setTextColor(...GREY)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.text('Framework: NIST Cybersecurity Framework 2.0 (NIST, 2024)  ·  MSc Management of Business Information Technology  ·  University of Greenwich', 14, 285)
    doc.text(`Page ${i} of ${pageCount}`, W - 14, 285, { align: 'right' })
  }

  if (save) doc.save(`CyberMaturity_${profile.orgName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`)
  return doc
}
