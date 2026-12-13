<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Building2, Inbox, Clock, Search as SearchIcon, CheckCircle2, X, Paperclip, StickyNote, Send, RotateCcw, ExternalLink, Lock, Mail, FileVideo,
} from 'lucide-vue-next'
import { destinations, findDestination } from '../data/mock'
import { reportStore, REPORT_STATUSES, resetReports, type ReportStatus } from '../store/reports'
import { fmtDateTime, fmtSize } from '../utils'

const filter = ref<ReportStatus | 'All'>('All')
const q = ref('')
const openId = ref<string | null>(null)
const note = ref('')

const reports = computed(() => reportStore.reports)
const count = (s: ReportStatus) => reports.value.filter((r) => r.status === s).length
const stats = computed(() => [
  { label: 'Total destinations', value: destinations.length, icon: Building2, tone: 'neutral' },
  { label: 'Total reports', value: reports.value.length, icon: Inbox, tone: 'neutral' },
  { label: 'Pending', value: count('Pending'), icon: Clock, tone: 'warn' },
  { label: 'Under investigation', value: count('Under investigation'), icon: SearchIcon, tone: 'info' },
  { label: 'Resolved', value: count('Resolved'), icon: CheckCircle2, tone: 'ok' },
])

const rows = computed(() => {
  const s = q.value.trim().toLowerCase()
  return reports.value.filter(
    (r) =>
      (filter.value === 'All' || r.status === filter.value) &&
      (!s || [r.id, r.category, r.description, findDestination(r.destinationId)?.name ?? ''].some((t) => t.toLowerCase().includes(s))),
  )
})
const current = computed(() => reports.value.find((r) => r.id === openId.value) ?? null)

const statusCls: Record<ReportStatus, string> = {
  Pending: 'pill-warn',
  'Under investigation': 'pill-info',
  Resolved: 'pill-ok',
  Rejected: 'pill-bad',
}

function open(id: string) {
  openId.value = id
  note.value = ''
}
function addNote() {
  if (!current.value || !note.value.trim()) return
  current.value.notes.push({ text: note.value.trim(), at: new Date().toISOString(), author: 'Admin (demo)' })
  note.value = ''
}
function resolve() {
  if (!current.value) return
  current.value.status = 'Resolved'
  current.value.notes.push({ text: 'Marked as resolved.', at: new Date().toISOString(), author: 'Admin (demo)' })
}
function reset() {
  if (confirm('Reset all demo reports to the initial sample data?')) {
    openId.value = null
    resetReports()
  }
}
</script>

<template>
  <div class="container admin">
    <div class="ahead">
      <div>
        <span class="eyebrow">Admin dashboard</span>
        <h1>Reports & investigations</h1>
        <p class="small muted row"><Lock :size="14" />Simulated admin interface — no real authentication. Customer reports are private and appear only here.</p>
      </div>
      <button class="btn btn-outline btn-sm" @click="reset"><RotateCcw :size="14" />Reset demo data</button>
    </div>

    <div class="stats">
      <div v-for="s in stats" :key="s.label" class="card stat" :class="s.tone">
        <span class="sicon"><component :is="s.icon" :size="18" /></span>
        <strong>{{ s.value }}</strong>
        <span class="xs muted">{{ s.label }}</span>
      </div>
    </div>

    <div class="card tablecard">
      <div class="row wrap between toolbar">
        <div class="row wrap">
          <button v-for="f in ['All', ...REPORT_STATUSES] as const" :key="f" class="chip" :class="{ active: filter === f }" @click="filter = f">
            {{ f }}
          </button>
        </div>
        <div class="searchbox">
          <SearchIcon :size="16" />
          <input v-model="q" class="input" placeholder="Search ID, destination, issue…" aria-label="Search reports" />
        </div>
      </div>
      <div class="tablewrap">
        <table>
          <thead>
            <tr><th>Report ID</th><th>Destination</th><th>Issue category</th><th>Description</th><th>Submitted</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id" :class="{ sel: r.id === openId }" @click="open(r.id)">
              <td class="mono small">{{ r.id }}</td>
              <td class="small strong">{{ findDestination(r.destinationId)?.name ?? '—' }}</td>
              <td class="small">{{ r.category }}</td>
              <td class="small desc">{{ r.description }}</td>
              <td class="small nowrap">{{ fmtDateTime(r.submittedAt) }}</td>
              <td><span class="pill" :class="statusCls[r.status]">{{ r.status }}</span></td>
              <td><button class="btn btn-outline btn-sm" @click.stop="open(r.id)">Open</button></td>
            </tr>
            <tr v-if="!rows.length"><td colspan="7" class="empty muted small">No reports match these filters.</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="current" class="overlay" @mousedown.self="openId = null">
        <aside class="drawer" role="dialog" aria-modal="true" :aria-label="`Report ${current.id}`">
          <header class="dhead">
            <div>
              <span class="mono small muted">{{ current.id }}</span>
              <h3>{{ current.category }}</h3>
              <RouterLink :to="`/destination/${current.destinationId}`" class="small link row" @click="openId = null">
                {{ findDestination(current.destinationId)?.name }}<ExternalLink :size="13" />
              </RouterLink>
            </div>
            <button class="btn btn-ghost btn-icon" aria-label="Close" @click="openId = null"><X :size="18" /></button>
          </header>

          <div class="dbody">
            <div class="field">
              <label for="st">Status</label>
              <div class="row">
                <select id="st" v-model="current.status" class="input">
                  <option v-for="s in REPORT_STATUSES" :key="s" :value="s">{{ s }}</option>
                </select>
                <button class="btn btn-primary" :disabled="current.status === 'Resolved'" @click="resolve"><CheckCircle2 :size="16" />Mark resolved</button>
              </div>
            </div>

            <div>
              <p class="label">Description</p>
              <p class="small box">{{ current.description }}</p>
              <p class="xs muted meta">Submitted {{ fmtDateTime(current.submittedAt) }}</p>
              <p v-if="current.contact" class="xs row meta"><Mail :size="13" />{{ current.contact }}</p>
            </div>

            <div>
              <p class="label row"><Paperclip :size="14" />Submitted evidence ({{ current.evidence.length }})</p>
              <div v-if="current.evidence.length" class="evgrid">
                <a v-for="(e, i) in current.evidence" :key="i" class="ev" :href="e.url ?? e.sample" target="_blank" rel="noopener" :class="{ nolink: !(e.url ?? e.sample) }">
                  <img v-if="(e.url || e.sample) && e.type.startsWith('image/')" :src="e.url ?? e.sample" :alt="e.name" />
                  <video v-else-if="e.url && e.type.startsWith('video/')" :src="e.url" controls muted />
                  <span v-else class="ph"><FileVideo :size="20" /><span class="xs">Preview not kept after reload</span></span>
                  <span class="xs evname">{{ e.name }} · {{ fmtSize(e.size) }}</span>
                </a>
              </div>
              <p v-else class="small muted">No evidence attached.</p>
            </div>

            <div>
              <p class="label row"><StickyNote :size="14" />Internal notes</p>
              <ul class="notes">
                <li v-for="(n, i) in current.notes" :key="i">
                  <p class="small">{{ n.text }}</p>
                  <span class="xs muted">{{ n.author }} · {{ fmtDateTime(n.at) }}</span>
                </li>
                <li v-if="!current.notes.length" class="small muted plain">No notes yet.</li>
              </ul>
              <form class="row addnote" @submit.prevent="addNote">
                <input v-model="note" class="input" placeholder="Add an internal note…" aria-label="Internal note" />
                <button class="btn btn-primary btn-icon" :disabled="!note.trim()" aria-label="Add note"><Send :size="16" /></button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.admin { padding: 32px 0 20px; display: grid; gap: 20px; }
.ahead { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.ahead h1 { font-size: clamp(1.8rem, 3.5vw, 2.4rem); margin: 6px 0; }
.ahead p.row { gap: 6px; }
.stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
.stat { padding: 16px; display: grid; gap: 2px; }
.stat strong { font-size: 1.8rem; color: var(--ink); letter-spacing: -0.03em; line-height: 1.2; margin-top: 8px; }
.sicon { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: var(--neutral-50); color: var(--text); }
.warn .sicon { background: var(--warn-bg); color: var(--warn); }
.info .sicon { background: var(--info-bg); color: var(--info); }
.ok .sicon { background: var(--ok-bg); color: var(--ok); }
.tablecard { overflow: hidden; }
.toolbar { padding: 14px; gap: 12px; border-bottom: 1px solid var(--line); }
.toolbar > .row { gap: 6px; }
.searchbox { position: relative; width: min(280px, 100%); }
.searchbox svg { position: absolute; left: 12px; top: 13px; color: var(--muted); }
.searchbox .input { padding-left: 36px; height: 40px; }
.tablewrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 860px; }
th { text-align: left; font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); font-weight: 600; padding: 10px 14px; background: var(--neutral-50); }
td { padding: 12px 14px; border-top: 1px solid var(--line); vertical-align: middle; }
tbody tr { cursor: pointer; transition: background 0.12s; }
tbody tr:hover, tbody tr.sel { background: var(--green-50); }
.strong { color: var(--ink); font-weight: 560; }
.desc { max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nowrap { white-space: nowrap; }
.empty { text-align: center; padding: 28px; cursor: default; }
.overlay { position: fixed; inset: 0; z-index: 90; background: rgba(6, 20, 15, 0.4); display: flex; justify-content: flex-end; }
.drawer { width: min(520px, 100%); height: 100%; background: #fff; box-shadow: var(--shadow-lg); display: flex; flex-direction: column; animation: slide 0.25s ease; }
@keyframes slide { from { transform: translateX(40px); opacity: 0.5; } }
.dhead { display: flex; justify-content: space-between; gap: 12px; padding: 20px; border-bottom: 1px solid var(--line); }
.dhead h3 { margin: 4px 0; }
.link { color: var(--green-800); gap: 4px; display: inline-flex; }
.dbody { padding: 20px; display: grid; gap: 22px; overflow-y: auto; align-content: start; }
.dbody .field .row { gap: 8px; }
.label.row { gap: 6px; }
.box { margin-top: 6px; padding: 12px; border-radius: 10px; background: var(--neutral-50); }
.meta { margin-top: 6px; gap: 6px; }
.evgrid { margin-top: 8px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ev { display: grid; gap: 4px; border: 1px solid var(--line); border-radius: 10px; padding: 6px; }
.ev:hover { border-color: var(--green-700); }
.ev.nolink { pointer-events: none; }
.ev img, .ev video, .ph { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; background: var(--neutral-50); }
.ph { display: grid; place-content: center; justify-items: center; gap: 4px; color: var(--muted); text-align: center; padding: 8px; }
.evname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.notes { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 8px; }
.notes li { padding: 10px 12px; border-radius: 10px; background: #fffbea; border: 1px solid #f5e7b0; }
.notes li.plain { background: none; border: 0; padding: 0; }
.addnote { margin-top: 10px; gap: 8px; }
@media (max-width: 980px) { .stats { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 560px) { .stats { grid-template-columns: 1fr 1fr; } }
</style>
