import { reactive, watch } from 'vue'
import type { ReportCategory } from '../data/mock'

// Customer reports live only in frontend state (persisted to localStorage so the
// admin page sees them across reloads). They are PRIVATE: never rendered on public pages.

export type ReportStatus = 'Pending' | 'Under investigation' | 'Resolved' | 'Rejected'
export const REPORT_STATUSES: ReportStatus[] = ['Pending', 'Under investigation', 'Resolved', 'Rejected']

export interface Evidence {
  name: string
  type: string
  size: number
  /** Object URL for files uploaded in this session; absent after reload or for seed data. */
  url?: string
  /** Static sample image for seed data. */
  sample?: string
}

export interface InternalNote {
  text: string
  at: string
  author: string
}

export interface Report {
  id: string
  destinationId: string
  category: ReportCategory
  description: string
  evidence: Evidence[]
  contact?: string
  submittedAt: string
  status: ReportStatus
  notes: InternalNote[]
}

const KEY = 'boramizmi.reports.v1'

const seed: Report[] = [
  {
    id: 'BRM-2026-4817',
    destinationId: 'beldersay-aqua-terrace',
    category: 'Incorrect facility availability',
    description: 'Instagram says the main pool is open but it was drained when we arrived at 11:00.',
    evidence: [{ name: 'pool_drained.jpg', type: 'image/jpeg', size: 412_000, sample: '/img/cctv-amirsoy-pool.jpg' }],
    submittedAt: '2026-12-12T11:42:00',
    status: 'Under investigation',
    notes: [{ text: 'CCTV analysis confirms maintenance. Contacting manager to update social media.', at: '2026-12-12T15:10:00', author: 'Admin' }],
  },
  {
    id: 'BRM-2026-4790',
    destinationId: 'chimgan-highland-lodges',
    category: 'Misleading photographs or videos',
    description: 'Room photo on the booking listing shows palm trees. This property is in the mountains.',
    evidence: [
      { name: 'listing_screenshot.png', type: 'image/png', size: 820_000, sample: '/img/vr-phone-pool.jpg' },
      { name: 'actual_room.jpg', type: 'image/jpeg', size: 640_000, sample: '/img/vr-room-capture.jpg' },
    ],
    contact: 'bekzod.demo@example.com',
    submittedAt: '2026-11-26T19:05:00',
    status: 'Pending',
    notes: [],
  },
  {
    id: 'BRM-2026-4752',
    destinationId: 'charvak-shore-park',
    category: 'Misleading photographs or videos',
    description: 'Sandy beach from their Telegram posts has been replaced by a paved promenade.',
    evidence: [{ name: 'promenade_now.jpg', type: 'image/jpeg', size: 530_000, sample: '/img/cctv-charvak-promenade.jpg' }],
    submittedAt: '2026-11-22T13:30:00',
    status: 'Pending',
    notes: [],
  },
  {
    id: 'BRM-2026-4701',
    destinationId: 'charvak-lakeside',
    category: 'Incorrect prices',
    description: 'Parking fee at the gate (40 000 UZS) was not listed anywhere.',
    evidence: [],
    submittedAt: '2026-11-10T09:15:00',
    status: 'Resolved',
    notes: [{ text: 'Manager confirmed fee. Price info updated on the destination profile.', at: '2026-11-11T10:00:00', author: 'Admin' }],
  },
]

function load(): Report[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Report[]
  } catch {
    /* ignore corrupt storage */
  }
  return structuredClone(seed)
}

export const reportStore = reactive({ reports: load() })

watch(
  () => reportStore.reports,
  (list) => {
    // Object URLs do not survive a reload, so drop them before persisting.
    const clean = list.map((r) => ({ ...r, evidence: r.evidence.map(({ url: _url, ...e }) => e) }))
    localStorage.setItem(KEY, JSON.stringify(clean))
  },
  { deep: true },
)

export function newReportId(): string {
  let id: string
  do id = `BRM-2026-${Math.floor(4900 + Math.random() * 5000)}`
  while (reportStore.reports.some((r) => r.id === id))
  return id
}

export function addReport(r: Omit<Report, 'id' | 'submittedAt' | 'status' | 'notes'>): Report {
  const report: Report = { ...r, id: newReportId(), submittedAt: new Date().toISOString(), status: 'Pending', notes: [] }
  reportStore.reports.unshift(report)
  return report
}

export function resetReports() {
  reportStore.reports.splice(0, reportStore.reports.length, ...structuredClone(seed))
}

// ---- Report modal (global, opened from any page) ----
export const reportModal = reactive<{ open: boolean; destinationId: string; category: ReportCategory | '' }>({
  open: false,
  destinationId: '',
  category: '',
})

export function openReport(destinationId = '', category: ReportCategory | '' = '') {
  reportModal.destinationId = destinationId
  reportModal.category = category
  reportModal.open = true
}
