// Simulated AI analysis for the Review / Destination Checker. Deterministic rules over the mock
// data — it imitates what the real system would report, and never claims certainty.
import { matchDestination, FACILITY_LABELS, type Destination, type Shot } from './mock'
import { ago, stampFromMinutes } from '../utils'

export type Outcome = 'Consistent with available evidence' | 'Potentially misleading' | 'Suspicious' | 'Insufficient evidence'

export interface AnalysisInput {
  mode: 'review' | 'destination'
  destinationName: string
  text: string
  url: string
  images: number
  videos: number
}

export interface AnalysisResult {
  outcome: Outcome
  destination?: Destination
  summary: string
  discrepancies: { title: string; detail: string }[]
  consistent: string[]
  evidence: { shot: Shot; caption: string; when: string }[]
  timeline: { label: string; when: string }[]
  coverage: number
  confidence: 'Low' | 'Moderate' | 'High'
  analyzedAt: string
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w))

export function analyze(input: AnalysisInput): AnalysisResult {
  const d = matchDestination(input.destinationName)
  const text = input.text.toLowerCase()
  const files = input.images + input.videos
  const analyzedAt = new Date().toISOString()

  if (!d) {
    return {
      outcome: 'Insufficient evidence',
      summary: input.destinationName.trim()
        ? `We could not match “${input.destinationName}” to a monitored destination, so there is no CCTV, inspection or 3D evidence to compare against.`
        : 'No destination was provided, so the submission could not be compared with any monitored evidence.',
      discrepancies: [],
      consistent: [],
      evidence: [],
      timeline: [{ label: 'Submission analysed', when: 'just now' }],
      coverage: files ? 14 : 6,
      confidence: 'Low',
      analyzedAt,
    }
  }

  const discrepancies: AnalysisResult['discrepancies'] = []
  const consistent: string[] = []
  const fac = (k: keyof typeof FACILITY_LABELS) => d.facilities.find((f) => f.key === k)!

  // Facility claims
  for (const [key, words] of [
    ['pool', ['pool', 'swim', 'basseyn']],
    ['cafe', ['cafe', 'café', 'coffee']],
    ['restaurant', ['restaurant', 'dinner', 'lunch', 'food']],
  ] as const) {
    if (!has(text, words as unknown as string[])) continue
    const f = fac(key)
    if (f.status === 'OPEN') consistent.push(`${FACILITY_LABELS[key]} is currently classified as OPEN (${f.source}, ${ago(f.minutesAgo)}).`)
    else
      discrepancies.push({
        title: `${FACILITY_LABELS[key]} availability`,
        detail: `The content implies the ${FACILITY_LABELS[key].toLowerCase()} is available, but it is currently classified as ${f.status} (${f.source}, ${ago(f.minutesAgo)}).${f.note ? ` ${f.note}.` : ''}`,
      })
  }

  // Crowd claims
  if (has(text, ['never crowded', 'not crowded', 'empty', 'quiet', 'no people', 'peaceful'])) {
    if (d.crowd.level !== 'Low')
      discrepancies.push({ title: 'Crowd level', detail: `Content suggests a quiet destination; simulated crowd analysis estimates ${d.crowd.occupancy}% occupancy (${d.crowd.level}).` })
    else consistent.push(`Crowd level is currently Low (${d.crowd.occupancy}%), consistent with the description.`)
  }

  // Features not observed
  if (d.region !== 'Charvak' && has(text, ['beach', 'sand', 'sea'])) {
    discrepancies.push({ title: 'Feature not observed', detail: 'Content mentions a beach, but no beach is present in CCTV coverage, inspection photos or 3D captures of this mountain destination.' })
  }
  if (has(text, ['palm'])) {
    discrepancies.push({ title: 'Feature not observed', detail: 'Palm trees are mentioned or shown, but none appear in any observed footage. This is a common sign of imagery from another property.' })
  }

  // Language patterns
  if (has(text, ['!!!', 'best in', 'best resort', 'perfect', 'must go', '5-star', 'luxury', 'always open', 'amazing'])) {
    discrepancies.push({ title: 'Language pattern', detail: 'Superlative, absolute wording often seen in promotional or incentivised content. This alone does not prove the content is fake.' })
  }

  // Price claims
  if (has(text, ['price', 'cheap', 'free', 'uzs', 'cost', '$'])) {
    d.score.price >= 75
      ? consistent.push(`Price transparency for this destination is rated ${d.score.price}/100 in demo data.`)
      : discrepancies.push({ title: 'Price information', detail: `Customers have reported price differences here (price transparency ${d.score.price}/100, demo). Verify the current price directly.` })
  }

  // Submitted visuals vs flagged promotional material
  const flagged = d.compare.find((c) => c.status === 'Discrepancy found')
  if (files && flagged) {
    discrepancies.push({ title: 'Visual comparison', detail: `Submitted visuals resemble promotional material already flagged for this destination (“${flagged.title}”): ${flagged.note}` })
  } else if (files) {
    consistent.push('Submitted visuals broadly match layout and features seen in recent observed imagery.')
  }

  if (input.url) consistent.push('Source URL recorded for manual follow-up by the investigation team.')

  const signal = text.trim().length >= 25 || files > 0
  let outcome: Outcome
  if (!signal && !discrepancies.length) outcome = 'Insufficient evidence'
  else if (discrepancies.length >= 3) outcome = 'Suspicious'
  else if (discrepancies.length >= 1) outcome = 'Potentially misleading'
  else outcome = 'Consistent with available evidence'

  const online = d.cameras.filter((c) => c.online).length
  const coverage = Math.min(96, Math.round((online / d.cameras.length) * 50 + (files ? 18 : 0) + (text.length > 25 ? 10 : 0) + 14))

  const summaries: Record<Outcome, string> = {
    'Consistent with available evidence': `The submission about ${d.name} is consistent with the evidence currently available. No significant inconsistencies were found.`,
    'Potentially misleading': `Parts of the submission about ${d.name} do not match currently available evidence. It may be outdated or selectively presented.`,
    Suspicious: `Several elements of the submission about ${d.name} conflict with available evidence and match common patterns of misleading content.`,
    'Insufficient evidence': `There is not enough information in the submission to compare against the evidence for ${d.name}. Add review text, photos or a video.`,
  }

  return {
    outcome,
    destination: d,
    summary: summaries[outcome],
    discrepancies,
    consistent,
    evidence: [
      { shot: d.cameras[0]!.shot, caption: `${d.cameras[0]!.name} · ${d.cameras[0]!.zone} (simulated CCTV)`, when: stampFromMinutes(d.lastUpdatedMinutes) },
      { shot: d.compare[0]!.actual.shot, caption: d.compare[0]!.actual.source, when: d.compare[0]!.actual.date },
      { shot: d.vr[0]!.shot, caption: `3D capture · ${d.vr[0]!.name}`, when: d.vr[0]!.captured },
    ],
    timeline: [
      { label: 'Latest simulated CCTV analysis', when: stampFromMinutes(d.lastUpdatedMinutes) },
      { label: 'Last field inspection', when: d.lastInspection },
      { label: '3D capture', when: d.vr[0]!.captured },
      { label: 'Submission analysed', when: 'just now' },
    ],
    coverage,
    confidence: coverage > 70 ? 'High' : coverage > 45 ? 'Moderate' : 'Low',
    analyzedAt,
  }
}
