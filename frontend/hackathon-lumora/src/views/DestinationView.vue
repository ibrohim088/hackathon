<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MapPin, Clock, Phone, Globe, Wallet, ArrowLeft, Flag, Waves, Coffee, UtensilsCrossed, BedDouble, Car, CalendarCheck,
  RefreshCw, Star, BadgeCheck, Paperclip, HelpCircle, Info, Camera, Images, Glasses, Activity, MessageSquareText,
} from 'lucide-vue-next'
import { findDestination, totalScore, FACILITY_LABELS, REFERENCE_IMAGES, type FacilityKey, type ReviewLabel } from '../data/mock'
import ShotImg from '../components/ShotImg.vue'
import ScoreRing from '../components/ScoreRing.vue'
import ScoreBreakdown from '../components/ScoreBreakdown.vue'
import CrowdMeter from '../components/CrowdMeter.vue'
import FacilityPill from '../components/FacilityPill.vue'
import CctvViewer from '../components/CctvViewer.vue'
import CompareViewer from '../components/CompareViewer.vue'
import VrViewer from '../components/VrViewer.vue'
import { openReport } from '../store/reports'
import { ago, fmtDate, stampFromMinutes } from '../utils'

const props = defineProps<{ id: string }>()
const d = computed(() => findDestination(props.id))
const score = computed(() => (d.value ? totalScore(d.value.score) : 0))
const photo = ref(0)

const facIcon: Record<FacilityKey, unknown> = { pool: Waves, cafe: Coffee, restaurant: UtensilsCrossed, accommodation: BedDouble, parking: Car }
const labelInfo: Record<ReviewLabel, { cls: string; icon: unknown }> = {
  'Verified Visit': { cls: 'pill-ok', icon: BadgeCheck },
  'Supporting Evidence': { cls: 'pill-green', icon: Paperclip },
  Unverified: { cls: 'pill-info', icon: HelpCircle },
}

const reviewFilter = ref<ReviewLabel | 'All'>('All')
const reviews = computed(() => (d.value?.reviews ?? []).filter((r) => reviewFilter.value === 'All' || r.label === reviewFilter.value))
const avgRating = computed(() => {
  const r = d.value?.reviews ?? []
  return r.length ? (r.reduce((a, x) => a + x.rating, 0) / r.length).toFixed(1) : '—'
})

const tabs = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'facilities', label: 'Facilities', icon: Activity },
  { id: 'cctv', label: 'CCTV', icon: Camera },
  { id: 'compare', label: 'Advertised vs Actual', icon: Images },
  { id: 'vr', label: '3D / VR', icon: Glasses },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareText },
]
function jump(id: string) {
  const el = document.getElementById(id)
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 130, behavior: 'smooth' })
}
</script>

<template>
  <div v-if="!d" class="container section notfound">
    <h2>Destination not found</h2>
    <p class="muted">This demo destination does not exist.</p>
    <RouterLink to="/" class="btn btn-primary"><ArrowLeft :size="16" />Back to destinations</RouterLink>
  </div>

  <div v-else :key="d.id">
    <!-- 1. Overview -->
    <section id="overview" class="top">
      <div class="container">
        <RouterLink to="/" class="back small"><ArrowLeft :size="16" />All destinations</RouterLink>
        <div class="head">
          <div>
            <div class="row wrap">
              <span class="pill pill-green">{{ d.category }}</span>
              <span class="demo-tag">Demo data</span>
            </div>
            <h1>{{ d.name }}</h1>
            <p class="row muted loc"><MapPin :size="16" />{{ d.location }}</p>
          </div>
          <div class="row wrap">
            <button class="btn btn-outline" @click="openReport(d.id)"><Flag :size="16" />Report incorrect information</button>
            <button class="btn btn-primary" @click="jump('vr')"><Glasses :size="16" />Explore in 3D</button>
          </div>
        </div>

        <div class="overview">
          <div class="gallery">
            <Transition name="fade" mode="out-in">
              <ShotImg :key="photo" :shot="d.gallery[photo]!" :alt="`${d.name} photo ${photo + 1}`" class="main-photo" eager />
            </Transition>
            <div class="thumbs">
              <button v-for="(g, i) in d.gallery" :key="i" :class="{ active: i === photo }" :aria-label="`Show photo ${i + 1}`" @click="photo = i">
                <ShotImg :shot="g" :alt="`${d.name} thumbnail ${i + 1}`" class="timg" />
              </button>
            </div>
          </div>

          <aside class="card card-pad summary">
            <div class="row score-row">
              <ScoreRing :score="score" :size="84" :stroke="7" />
              <div>
                <p class="label">Promise vs Reality Score</p>
                <p class="xs muted">Illustrative demo score out of 100 — not an official certification.</p>
              </div>
            </div>
            <ScoreBreakdown :score="d.score" />
            <ul class="facts small">
              <li><Clock :size="16" /><span>{{ d.hours }}</span></li>
              <li><Phone :size="16" /><span>{{ d.phone }}</span></li>
              <li><Globe :size="16" /><span>{{ d.website }}</span></li>
              <li><Wallet :size="16" /><span>From {{ d.priceFrom }}</span></li>
              <li><CalendarCheck :size="16" /><span>Last field inspection: {{ fmtDate(d.lastInspection) }}</span></li>
              <li><RefreshCw :size="16" /><span>Data updated {{ ago(d.lastUpdatedMinutes) }} (simulated)</span></li>
            </ul>
          </aside>
        </div>
        <p class="desc">{{ d.description }}</p>
      </div>
    </section>

    <nav class="tabs">
      <div class="container row">
        <button v-for="t in tabs" :key="t.id" class="tab" @click="jump(t.id)"><component :is="t.icon" :size="15" />{{ t.label }}</button>
      </div>
    </nav>

    <!-- 2 + 3. Facilities & crowd -->
    <section id="facilities" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Facility availability</span>
            <h2>What is open right now</h2>
          </div>
          <p class="small muted">Statuses are simulated outputs of the CCTV analysis plus manager and staff updates.</p>
        </div>
        <div class="fac-grid">
          <div v-for="f in d.facilities" :key="f.key" class="card card-pad fac">
            <div class="row between">
              <span class="ficon"><component :is="facIcon[f.key]" :size="18" /></span>
              <FacilityPill :status="f.status" />
            </div>
            <strong>{{ FACILITY_LABELS[f.key] }}</strong>
            <p v-if="f.note" class="xs">{{ f.note }}</p>
            <p class="xs muted">Updated {{ ago(f.minutesAgo) }} · {{ stampFromMinutes(f.minutesAgo) }}</p>
            <p class="xs muted">Source: {{ f.source }}</p>
          </div>
        </div>

        <div class="card card-pad crowd">
          <div class="crowd-l">
            <span class="eyebrow">Crowd monitoring</span>
            <h3>{{ d.crowd.level }} crowd · {{ d.crowd.occupancy }}% estimated occupancy</h3>
            <p class="xs muted">Last update {{ ago(d.crowd.minutesAgo) }} ({{ stampFromMinutes(d.crowd.minutesAgo) }}) · simulated estimate from anonymized people counts</p>
            <CrowdMeter :level="d.crowd.level" :occupancy="d.crowd.occupancy" />
          </div>
          <div class="people" aria-hidden="true">
            <span v-for="i in 20" :key="i" class="p" :class="{ on: i <= Math.round(d.crowd.occupancy / 5) }" />
          </div>
        </div>
      </div>
    </section>

    <!-- 4. CCTV -->
    <section id="cctv" class="section alt">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">CCTV monitoring</span>
            <h2>Anonymized camera analytics</h2>
          </div>
          <p class="small muted">Select a camera. Feeds are simulated demonstrations built from sample imagery; no real cameras are connected.</p>
        </div>
        <CctvViewer :cameras="d.cameras" :destination="d.name" />
      </div>
    </section>

    <!-- 5. Advertised vs Actual -->
    <section id="compare" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Advertised vs actual</span>
            <h2>Does it look like the ads?</h2>
          </div>
          <p class="small muted">Switch between promotional and observed photos, or drag the slider to compare.</p>
        </div>
        <CompareViewer :pairs="d.compare" :destination-id="d.id" />
      </div>
    </section>

    <!-- 6. VR -->
    <section id="vr" class="section alt">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">3D / VR experience</span>
            <h2>Walk through it before you book</h2>
          </div>
          <p class="small muted">Our field team captures real rooms and facilities on site. Below is a lightweight demonstration viewer.</p>
        </div>
        <VrViewer :scenes="d.vr" />
        <div class="capture">
          <figure class="card">
            <img :src="REFERENCE_IMAGES.room" alt="Field team capturing a hotel room and the generated 3D scene on a phone" loading="lazy" />
            <figcaption class="xs muted">How capture works: a team member scans the room on site, then the scene is reconstructed for 3D / VR viewing.</figcaption>
          </figure>
          <figure class="card">
            <img :src="REFERENCE_IMAGES.promo" alt="Traveller opening a 3D / VR view of a resort on a phone" loading="lazy" />
            <figcaption class="xs muted">On mobile: open “View in 3D / VR mode” to explore actual rooms and pools in 360°.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- 7. Reviews -->
    <section id="reviews" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Customer reviews</span>
            <h2 class="row"><Star :size="22" class="star" />{{ avgRating }} <span class="muted small">· {{ d.reviews.length }} sample reviews</span></h2>
          </div>
          <button class="btn btn-outline" @click="openReport(d.id)"><Flag :size="16" />Report incorrect information</button>
        </div>
        <div class="row wrap filters">
          <button v-for="f in ['All', 'Verified Visit', 'Supporting Evidence', 'Unverified'] as const" :key="f" class="chip" :class="{ active: reviewFilter === f }" @click="reviewFilter = f">{{ f }}</button>
        </div>
        <div class="reviews">
          <article v-for="r in reviews" :key="r.id" class="card card-pad review">
            <div class="row between wrap">
              <div class="row">
                <span class="avatar">{{ r.author[0] }}</span>
                <div>
                  <strong>{{ r.author }}</strong>
                  <p class="xs muted">{{ fmtDate(r.date) }}</p>
                </div>
              </div>
              <span class="pill" :class="labelInfo[r.label].cls"><component :is="labelInfo[r.label].icon" :size="12" />{{ r.label }}</span>
            </div>
            <div class="stars" :aria-label="`${r.rating} out of 5`">
              <Star v-for="i in 5" :key="i" :size="15" :class="i <= r.rating ? 'on' : 'off'" />
            </div>
            <p class="small">{{ r.text }}</p>
            <button class="btn btn-ghost btn-sm flag" @click="openReport(d.id, 'Suspicious reviews')"><Flag :size="13" />Report review</button>
          </article>
          <p v-if="!reviews.length" class="muted small">No reviews with this label.</p>
        </div>
        <p class="xs muted note"><Info :size="13" />Customer reports are private and only visible to administrators. They are never shown on this page.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.notfound { display: grid; gap: 12px; justify-items: start; }
.top { padding: 24px 0 8px; }
.back { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); margin-bottom: 14px; }
.back:hover { color: var(--green-800); }
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 22px; }
.head h1 { font-size: clamp(1.9rem, 4vw, 2.8rem); margin-top: 10px; }
.loc { gap: 6px; margin-top: 8px; }
.overview { display: grid; grid-template-columns: 1.6fr 1fr; gap: 20px; }
.gallery { display: grid; gap: 10px; }
.main-photo { aspect-ratio: 16 / 10; border-radius: var(--radius-lg); }
.thumbs { display: flex; gap: 10px; }
.thumbs button { padding: 0; border: 2px solid transparent; border-radius: 12px; overflow: hidden; cursor: pointer; background: none; opacity: 0.75; transition: all 0.15s; }
.thumbs button.active, .thumbs button:hover { border-color: var(--green-700); opacity: 1; }
.timg { width: 96px; height: 64px; }
.summary { display: grid; gap: 18px; align-content: start; }
.score-row { gap: 14px; }
.facts { list-style: none; margin: 0; padding: 16px 0 0; border-top: 1px solid var(--line); display: grid; gap: 9px; }
.facts li { display: flex; gap: 10px; align-items: flex-start; }
.facts svg { flex-shrink: 0; margin-top: 2px; color: var(--green-700); }
.desc { margin-top: 18px; max-width: 75ch; }
.tabs { position: sticky; top: 66px; z-index: 30; background: rgba(250, 251, 250, 0.95); backdrop-filter: blur(8px); border-block: 1px solid var(--line); margin-top: 28px; }
.tabs .row { gap: 4px; overflow-x: auto; padding: 8px 0; scrollbar-width: none; }
.tab { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 8px 12px; border-radius: 999px; font-size: 0.86rem; font-weight: 540; cursor: pointer; white-space: nowrap; color: var(--text); }
.tab:hover { background: var(--green-100); color: var(--green-900); }
.alt { background: var(--surface); border-block: 1px solid var(--line); }
.fac-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
.fac { display: grid; gap: 6px; align-content: start; min-width: 0; }
.fac strong { color: var(--ink); margin-top: 6px; }
.ficon { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--green-100); color: var(--green-800); }
.crowd { margin-top: 16px; display: grid; grid-template-columns: 1.3fr 1fr; gap: 28px; align-items: center; }
.crowd-l { display: grid; gap: 8px; }
.people { display: grid; grid-template-columns: repeat(10, 1fr); gap: 8px; }
.p { aspect-ratio: 1; border-radius: 50% 50% 40% 40%; background: #e7ebe8; transition: background 0.4s; }
.p.on { background: var(--green-700); }
.capture { margin-top: 18px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.capture figure { margin: 0; overflow: hidden; }
.capture img { aspect-ratio: 16 / 8; object-fit: cover; width: 100%; }
.capture figcaption { padding: 10px 14px; }
.star { color: #e0a400; fill: #e0a400; }
h2.row { gap: 8px; }
.filters { gap: 8px; margin-bottom: 16px; }
.reviews { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.review { display: grid; gap: 10px; align-content: start; }
.review strong { color: var(--ink); font-size: 0.92rem; }
.review .row { gap: 10px; }
.avatar { width: 34px; height: 34px; border-radius: 50%; background: var(--green-100); color: var(--green-900); display: grid; place-items: center; font-weight: 650; }
.stars { display: flex; gap: 2px; }
.stars .on { color: #e0a400; fill: #e0a400; }
.stars .off { color: #d5dad7; }
.flag { justify-self: start; color: var(--muted); padding: 0 8px; }
.note { display: flex; gap: 6px; align-items: center; margin-top: 18px; }
@media (max-width: 1050px) {
  .fac-grid { grid-template-columns: repeat(3, 1fr); }
  .reviews { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 860px) {
  .overview, .crowd, .capture { grid-template-columns: 1fr; }
  .fac-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fac .row { flex-wrap: wrap; gap: 6px; }
  .reviews { grid-template-columns: 1fr; }
  .tabs { top: 66px; }
}
</style>
