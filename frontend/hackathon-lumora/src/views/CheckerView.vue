<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ScanEye, MessageSquareText, MapPinned, Link, Loader2, CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, ArrowRight,
  RotateCcw, Flag, ShieldAlert, Check, Clock, Sparkles,
} from 'lucide-vue-next'
import { destinations } from '../data/mock'
import { analyze, type AnalysisResult, type Outcome } from '../data/analysis'
import FileDrop, { type DroppedFile } from '../components/FileDrop.vue'
import ShotImg from '../components/ShotImg.vue'
import { openReport } from '../store/reports'
import { fmtDateTime } from '../utils'

type Mode = 'review' | 'destination'
const route = useRoute()
const router = useRouter()
const mode = ref<Mode>(route.query.mode === 'destination' ? 'destination' : 'review')
watch(() => route.query.mode, (m) => (mode.value = m === 'destination' ? 'destination' : 'review'))
function setMode(m: Mode) {
  mode.value = m
  router.replace({ query: m === 'destination' ? { mode: m } : {} })
  reset()
}

// Review checker fields
const reviewText = ref('')
const reviewImages = ref<DroppedFile[]>([])
const reviewVideos = ref<DroppedFile[]>([])
const reviewDest = ref('')
const reviewUrl = ref('')
// Destination checker fields
const destName = ref('')
const adPhotos = ref<DroppedFile[]>([])
const adVideos = ref<DroppedFile[]>([])
const postUrl = ref('')
const verifyText = ref('')

const tried = ref(false)
const stages = ['Analyzing submitted content', 'Identifying the destination', 'Comparing available visual evidence', 'Checking inconsistencies', 'Generating results']
const phase = ref<'form' | 'running' | 'done'>('form')
const stage = ref(0)
const result = ref<AnalysisResult | null>(null)
let timer = 0

const error = computed(() => {
  if (mode.value === 'review') {
    if (!reviewDest.value.trim()) return 'Enter the destination name.'
    if (!reviewText.value.trim() && !reviewImages.value.length && !reviewVideos.value.length) return 'Add review text, images or a video to analyse.'
  } else {
    if (!destName.value.trim()) return 'Enter the destination name.'
    if (!adPhotos.value.length && !adVideos.value.length && !postUrl.value.trim() && !verifyText.value.trim())
      return 'Add advertised photos, a video, a post URL or describe what to verify.'
  }
  return ''
})

function loadExample() {
  if (mode.value === 'review') {
    reviewDest.value = 'Beldersay Aqua Terrace'
    reviewText.value = 'Biggest pool in the region, always open, never crowded! Perfect for families, best resort ever!!!'
    reviewUrl.value = 'https://example.com/review/123'
  } else {
    destName.value = 'Chimgan Highland Lodges'
    postUrl.value = 'https://t.me/example_channel/412'
    verifyText.value = 'The listing shows rooms with palm trees and a private beach. Is this real? Is the pool open?'
  }
}

function submit() {
  tried.value = true
  if (error.value) return
  phase.value = 'running'
  stage.value = 0
  const input =
    mode.value === 'review'
      ? { mode: mode.value, destinationName: reviewDest.value, text: reviewText.value, url: reviewUrl.value, images: reviewImages.value.length, videos: reviewVideos.value.length }
      : { mode: mode.value, destinationName: destName.value, text: verifyText.value, url: postUrl.value, images: adPhotos.value.length, videos: adVideos.value.length }
  const step = () => {
    if (stage.value < stages.length - 1) {
      stage.value++
      timer = window.setTimeout(step, 650 + Math.random() * 450)
    } else {
      timer = window.setTimeout(() => {
        result.value = analyze(input)
        phase.value = 'done'
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 600)
    }
  }
  timer = window.setTimeout(step, 700)
}

function reset() {
  clearTimeout(timer)
  phase.value = 'form'
  result.value = null
  tried.value = false
}
onBeforeUnmount(() => clearTimeout(timer))

const outcomeInfo: Record<Outcome, { cls: string; icon: unknown }> = {
  'Consistent with available evidence': { cls: 'ok', icon: CheckCircle2 },
  'Potentially misleading': { cls: 'warn', icon: AlertTriangle },
  Suspicious: { cls: 'bad', icon: AlertOctagon },
  'Insufficient evidence': { cls: 'info', icon: HelpCircle },
}
</script>

<template>
  <div>
    <section class="hero">
      <div class="container">
        <span class="eyebrow row"><Sparkles :size="14" />AI Review &amp; Destination Checker</span>
        <h1>Not sure whether it's real?<br />Let AI investigate.</h1>
        <p class="lead">
          Submit a review, photo, video or social media post. We compare it with monitored CCTV analytics, inspection photos and 3D
          captures, and show what matches and what doesn't.
        </p>
        <div class="seg" role="tablist">
          <button role="tab" :aria-selected="mode === 'review'" :class="{ on: mode === 'review' }" @click="setMode('review')">
            <MessageSquareText :size="17" />AI Review Checker
          </button>
          <button role="tab" :aria-selected="mode === 'destination'" :class="{ on: mode === 'destination' }" @click="setMode('destination')">
            <MapPinned :size="17" />AI Destination Checker
          </button>
        </div>
      </div>
    </section>

    <section class="container body">
      <!-- FORM -->
      <form v-if="phase === 'form'" class="card form" novalidate @submit.prevent="submit">
        <div class="row between wrap fhead">
          <div>
            <h3>{{ mode === 'review' ? 'Check a review' : 'Check a destination’s advertising' }}</h3>
            <p class="small muted">
              {{ mode === 'review' ? 'Paste a review and attach any photos or videos that came with it.' : 'Upload the advertised photos or videos, or paste the Instagram / Telegram post.' }}
            </p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" @click="loadExample"><Sparkles :size="14" />Fill example</button>
        </div>

        <template v-if="mode === 'review'">
          <div class="two-col">
            <div class="field">
              <label for="rv-dest">Destination name</label>
              <input id="rv-dest" v-model="reviewDest" class="input" list="dest-list" placeholder="e.g. Charvak Lakeside Resort" />
            </div>
            <div class="field">
              <label for="rv-url">Source URL <span class="muted">(optional)</span></label>
              <div class="iconinput"><Link :size="16" /><input id="rv-url" v-model="reviewUrl" class="input" type="url" placeholder="https://…" /></div>
            </div>
          </div>
          <div class="field">
            <label for="rv-text">Review text</label>
            <textarea id="rv-text" v-model="reviewText" class="input" placeholder="Paste the review you want to check…" />
          </div>
          <div class="two-col">
            <div class="field"><span class="label">Images</span><FileDrop v-model="reviewImages" accept="image/*" label="Drop review images" hint="JPG, PNG, WEBP, HEIC" /></div>
            <div class="field"><span class="label">Videos</span><FileDrop v-model="reviewVideos" accept="video/*" label="Drop review videos" hint="MP4, MOV, WEBM" :max="3" /></div>
          </div>
        </template>

        <template v-else>
          <div class="two-col">
            <div class="field">
              <label for="dc-dest">Destination name</label>
              <input id="dc-dest" v-model="destName" class="input" list="dest-list" placeholder="e.g. Chimgan Highland Lodges" />
            </div>
            <div class="field">
              <label for="dc-url">Instagram or Telegram post URL</label>
              <div class="iconinput"><Link :size="16" /><input id="dc-url" v-model="postUrl" class="input" type="url" placeholder="https://instagram.com/p/… or https://t.me/…" /></div>
            </div>
          </div>
          <div class="two-col">
            <div class="field"><span class="label">Advertised photographs</span><FileDrop v-model="adPhotos" accept="image/*" label="Drop advertised photos" hint="JPG, PNG, WEBP, HEIC" /></div>
            <div class="field"><span class="label">Promotional videos</span><FileDrop v-model="adVideos" accept="video/*" label="Drop promotional videos" hint="MP4, MOV, WEBM" :max="3" /></div>
          </div>
          <div class="field">
            <label for="dc-verify">What do you want to verify?</label>
            <textarea id="dc-verify" v-model="verifyText" class="input" placeholder="e.g. Is the pool really open in December? Does the room look like this photo?" />
          </div>
        </template>

        <datalist id="dest-list"><option v-for="d in destinations" :key="d.id" :value="d.name" /></datalist>

        <div class="row between wrap factions">
          <p class="xs muted row"><ShieldAlert :size="14" />Simulated analysis for demonstration. Results are an assessment, not proof.</p>
          <div class="row">
            <span v-if="tried && error" class="err small">{{ error }}</span>
            <button class="btn btn-primary"><ScanEye :size="17" />Analyze with AI</button>
          </div>
        </div>
      </form>

      <!-- RUNNING -->
      <div v-else-if="phase === 'running'" class="card running">
        <Loader2 :size="36" class="spin accent" />
        <h3>AI analysis in progress</h3>
        <div class="bar"><div class="fill" :style="{ width: ((stage + 1) / stages.length) * 100 + '%' }" /></div>
        <ol class="stages">
          <li v-for="(s, i) in stages" :key="s" :class="{ done: i < stage, cur: i === stage }">
            <span class="dot"><Check v-if="i < stage" :size="13" /><Loader2 v-else-if="i === stage" :size="13" class="spin" /></span>{{ s }}…
          </li>
        </ol>
        <button class="btn btn-ghost btn-sm" @click="reset">Cancel</button>
      </div>

      <!-- RESULT -->
      <div v-else-if="result" class="result">
        <div class="card verdict" :class="outcomeInfo[result.outcome].cls">
          <component :is="outcomeInfo[result.outcome].icon" :size="34" />
          <div class="vtext">
            <span class="xs muted">Assessment · simulated AI · {{ fmtDateTime(result.analyzedAt) }}</span>
            <h2>{{ result.outcome }}</h2>
            <p>{{ result.summary }}</p>
          </div>
          <div class="cov">
            <span class="xs muted">Evidence coverage</span>
            <strong>{{ result.coverage }}%</strong>
            <div class="bar sm"><div class="fill" :style="{ width: result.coverage + '%' }" /></div>
            <span class="xs muted">Confidence: {{ result.confidence }}</span>
          </div>
        </div>

        <div class="rgrid">
          <div class="card card-pad">
            <h3 class="row"><AlertTriangle :size="18" class="warn-i" />Detected discrepancies ({{ result.discrepancies.length }})</h3>
            <ul v-if="result.discrepancies.length" class="dlist">
              <li v-for="(x, i) in result.discrepancies" :key="i"><strong>{{ x.title }}</strong><p class="small">{{ x.detail }}</p></li>
            </ul>
            <p v-else class="small muted">No inconsistencies detected against available evidence.</p>
            <template v-if="result.consistent.length">
              <h3 class="row mt"><CheckCircle2 :size="18" class="ok-i" />Consistent findings</h3>
              <ul class="clist small"><li v-for="(c, i) in result.consistent" :key="i">{{ c }}</li></ul>
            </template>
          </div>

          <div class="card card-pad">
            <h3 class="row"><Clock :size="18" />Evidence timestamps</h3>
            <ul class="tl small">
              <li v-for="t in result.timeline" :key="t.label"><span>{{ t.label }}</span><span class="muted">{{ t.when }}</span></li>
            </ul>
            <p class="xs muted disc">
              This is a simulated assessment produced for a hackathon demonstration. It compares the submission with available evidence and cannot
              definitively prove that content is real or fake.
            </p>
          </div>
        </div>

        <div v-if="result.evidence.length" class="card card-pad">
          <h3>Supporting photographs</h3>
          <div class="ev">
            <figure v-for="(e, i) in result.evidence" :key="i">
              <ShotImg :shot="e.shot" :alt="e.caption" class="evimg" />
              <figcaption class="xs"><strong>{{ e.caption }}</strong><span class="muted">{{ e.when }}</span></figcaption>
            </figure>
          </div>
        </div>

        <div class="row wrap ractions">
          <RouterLink v-if="result.destination" :to="`/destination/${result.destination.id}`" class="btn btn-primary">
            Open {{ result.destination.name }} profile<ArrowRight :size="16" />
          </RouterLink>
          <button v-if="result.destination" class="btn btn-outline" @click="openReport(result.destination.id, mode === 'review' ? 'Suspicious reviews' : 'Misleading photographs or videos')">
            <Flag :size="16" />Report to our team
          </button>
          <button class="btn btn-ghost" @click="reset"><RotateCcw :size="16" />Check something else</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero { padding: 52px 0 36px; background: linear-gradient(180deg, var(--green-50), var(--bg)); border-bottom: 1px solid var(--line); }
.hero .eyebrow { gap: 6px; }
.hero h1 { margin-top: 12px; font-size: clamp(2rem, 4.5vw, 3.1rem); }
.lead { margin-top: 14px; max-width: 62ch; font-size: 1.05rem; }
.seg { margin-top: 26px; display: inline-flex; flex-wrap: wrap; padding: 5px; border-radius: 999px; background: #fff; border: 1px solid var(--line-strong); box-shadow: var(--shadow-sm); }
.seg button { display: inline-flex; align-items: center; gap: 8px; border: 0; background: transparent; padding: 10px 18px; border-radius: 999px; font-weight: 560; cursor: pointer; color: var(--text); }
.seg button.on { background: var(--green-900); color: #fff; }
.body { padding: 32px 0 20px; }
.form { padding: 24px; display: grid; gap: 18px; }
.fhead { gap: 12px; }
.iconinput { position: relative; }
.iconinput svg { position: absolute; left: 13px; top: 14px; color: var(--muted); }
.iconinput .input { padding-left: 38px; }
.factions { gap: 12px; padding-top: 6px; border-top: 1px solid var(--line); }
.factions .row { gap: 12px; }
.factions p.row { gap: 6px; }
.err { color: var(--bad); }
.running { padding: 44px 24px; display: grid; justify-items: center; gap: 16px; text-align: center; }
.accent { color: var(--green-700); }
.bar { width: min(460px, 100%); height: 6px; border-radius: 99px; background: #e7ebe8; overflow: hidden; }
.bar.sm { width: 100%; }
.fill { height: 100%; background: var(--green-700); border-radius: 99px; transition: width 0.5s ease; }
.stages { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; text-align: left; }
.stages li { display: flex; align-items: center; gap: 10px; color: var(--muted); font-size: 0.95rem; }
.stages li.cur { color: var(--ink); font-weight: 560; }
.stages li.done { color: var(--ok); }
.dot { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; border: 1.5px solid currentColor; }
.result { display: grid; gap: 18px; }
.verdict { padding: 24px; display: grid; grid-template-columns: auto 1fr 200px; gap: 18px; align-items: start; border-left-width: 5px; }
.verdict.ok { border-left-color: var(--ok); }
.verdict.ok > svg { color: var(--ok); }
.verdict.warn { border-left-color: #d89216; }
.verdict.warn > svg { color: var(--warn); }
.verdict.bad { border-left-color: var(--bad); }
.verdict.bad > svg { color: var(--bad); }
.verdict.info { border-left-color: var(--info); }
.verdict.info > svg { color: var(--info); }
.vtext { display: grid; gap: 6px; }
.cov { display: grid; gap: 4px; }
.cov strong { font-size: 1.6rem; color: var(--ink); }
.rgrid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 18px; }
h3.row { gap: 8px; }
.mt { margin-top: 20px; }
.warn-i { color: var(--warn); }
.ok-i { color: var(--ok); }
.dlist { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 10px; }
.dlist li { padding: 12px 14px; border-radius: 10px; background: var(--warn-bg); }
.dlist strong { color: var(--ink); font-size: 0.9rem; }
.clist { margin: 10px 0 0; padding-left: 18px; display: grid; gap: 6px; }
.tl { list-style: none; padding: 0; margin: 12px 0 0; display: grid; }
.tl li { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); }
.disc { margin-top: 14px; padding: 10px 12px; border-radius: 10px; background: var(--neutral-50); }
.ev { margin-top: 12px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.ev figure { margin: 0; }
.evimg { aspect-ratio: 16 / 10; border-radius: 12px; }
.ev figcaption { display: grid; margin-top: 6px; }
.ev strong { color: var(--ink); font-weight: 560; }
.ractions { gap: 10px; }
@media (max-width: 860px) {
  .verdict { grid-template-columns: 1fr; }
  .rgrid { grid-template-columns: 1fr; }
  .ev { grid-template-columns: 1fr 1fr; }
}
</style>
