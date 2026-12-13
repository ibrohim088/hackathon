<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, ScanEye, Camera, Images, Glasses, Flag, ShieldCheck, ArrowRight, X } from 'lucide-vue-next'
import { destinations, CATEGORY_FILTERS, totalScore, REFERENCE_IMAGES, type Category } from '../data/mock'
import DestinationCard from '../components/DestinationCard.vue'
import ShotImg from '../components/ShotImg.vue'

const q = ref('')
const cat = ref<Category | 'All'>('All')

const filtered = computed(() => {
  const s = q.value.trim().toLowerCase()
  return destinations.filter(
    (d) =>
      (cat.value === 'All' || d.category === cat.value) &&
      (!s || [d.name, d.location, d.region, d.category, d.tagline].some((t) => t.toLowerCase().includes(s))),
  )
})

const avg = Math.round(destinations.reduce((a, d) => a + totalScore(d.score), 0) / destinations.length)
const camCount = destinations.reduce((a, d) => a + d.cameras.length, 0)

function scrollToResults() {
  document.getElementById('destinations')?.scrollIntoView({ behavior: 'smooth' })
}

const features = [
  { icon: Camera, title: 'CCTV-powered monitoring', text: 'Anonymized computer-vision analytics show whether pools, cafés and restaurants are open and how crowded a place is.' },
  { icon: Images, title: 'Advertised vs reality', text: 'Side-by-side comparison of promotional photos with recent observed visuals, with dates and sources.' },
  { icon: ScanEye, title: 'AI content checker', text: 'Submit a suspicious review, photo, video or Instagram post and get an evidence-based assessment.' },
  { icon: Glasses, title: '3D / VR exploration', text: 'Our field team captures real rooms and facilities so you can walk through them before you book.' },
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">See the reality before you go.</span>
          <h1>Know the reality<br />before you visit.</h1>
          <p class="lead">
            Explore recreational destinations using AI-powered monitoring, real-world visual evidence and transparent facility
            information.
          </p>
          <form class="search" @submit.prevent="scrollToResults">
            <Search :size="19" class="s-icon" />
            <input v-model="q" class="s-input" placeholder="Search Charvak, Chimgan, Beldersay, pools…" aria-label="Search destinations" />
            <button v-if="q" type="button" class="btn btn-ghost btn-icon clear" aria-label="Clear search" @click="q = ''"><X :size="16" /></button>
            <button class="btn btn-primary">Search</button>
          </form>
          <div class="row wrap hero-actions">
            <RouterLink to="/checker" class="btn btn-outline"><ScanEye :size="17" />Check a review or post</RouterLink>
            <span class="row muted small"><ShieldCheck :size="16" />Anonymized visual analytics</span>
          </div>
          <dl class="stats">
            <div><dt>{{ destinations.length }}</dt><dd>Demo destinations</dd></div>
            <div><dt>{{ camCount }}</dt><dd>Simulated camera feeds</dd></div>
            <div><dt>{{ avg }}</dt><dd>Avg. Promise vs Reality</dd></div>
          </dl>
        </div>
        <div class="hero-visual">
          <div class="feed card">
            <ShotImg :shot="{ src: REFERENCE_IMAGES.charvak, zoom: 1.15, origin: '40% 80%' }" alt="Simulated CCTV view of a lakeside resort" eager class="feed-img" />
            <div class="feed-top">
              <span class="pill pill-dark"><span class="rec" />CAM-01 · Simulated demo feed</span>
            </div>
            <div class="feed-panel">
              <div class="row between">
                <strong>Charvak Lakeside Resort</strong>
                <span class="pill pill-ok">Pool OPEN</span>
              </div>
              <div class="row between xs muted"><span>Crowd: Moderate · 58%</span><span>AI privacy masking on</span></div>
            </div>
          </div>
          <div class="float card">
            <span class="xs muted">AI Review Checker · demo</span>
            <strong class="small">“Pool open all season!”</strong>
            <span class="pill pill-warn">Potentially misleading</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Destinations -->
    <section id="destinations" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Destination discovery</span>
            <h2>Recreational destinations around Tashkent region</h2>
          </div>
          <p class="muted small">Status, crowd levels and scores below are demonstration data generated for this prototype.</p>
        </div>
        <div class="row wrap filters">
          <button
            v-for="f in CATEGORY_FILTERS"
            :key="f.value"
            class="chip"
            :class="{ active: cat === f.value }"
            @click="cat = f.value"
          >
            {{ f.label }}
          </button>
          <span class="muted small count">{{ filtered.length }} result{{ filtered.length === 1 ? '' : 's' }}</span>
        </div>
        <TransitionGroup name="rise" tag="div" class="cards">
          <DestinationCard v-for="d in filtered" :key="d.id" :d="d" />
        </TransitionGroup>
        <div v-if="!filtered.length" class="empty card card-pad">
          <p><strong>No destinations match “{{ q }}”.</strong></p>
          <button class="btn btn-outline btn-sm" @click="(q = ''), (cat = 'All')">Clear filters</button>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="section how">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">How Boramizmi AI works</span>
            <h2>Transparency from four angles</h2>
          </div>
        </div>
        <div class="features">
          <div v-for="f in features" :key="f.title" class="card card-pad feature">
            <span class="ficon"><component :is="f.icon" :size="20" /></span>
            <h3>{{ f.title }}</h3>
            <p class="small muted">{{ f.text }}</p>
          </div>
        </div>
        <div class="cta card">
          <div>
            <h3>Saw something that doesn't match reality?</h3>
            <p class="small muted">Reports go privately to our team. They are investigated and never published on destination pages.</p>
          </div>
          <div class="row wrap">
            <RouterLink to="/checker" class="btn btn-primary">Let AI investigate<ArrowRight :size="16" /></RouterLink>
            <RouterLink to="/destination/beldersay-aqua-terrace#reviews" class="btn btn-outline"><Flag :size="16" />See a report flow</RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding: 56px 0 40px;
  background: linear-gradient(180deg, var(--green-50), var(--bg));
  border-bottom: 1px solid var(--line);
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 48px;
  align-items: center;
}
.lead {
  margin-top: 18px;
  font-size: 1.1rem;
  max-width: 50ch;
}
h1 {
  margin-top: 12px;
}
.search {
  margin-top: 28px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #fff;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  padding: 6px 6px 6px 18px;
  box-shadow: var(--shadow);
  max-width: 540px;
}
.search:focus-within {
  border-color: var(--green-700);
}
.s-icon {
  color: var(--muted);
  flex-shrink: 0;
}
.s-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  height: 40px;
  background: transparent;
}
.clear {
  width: 32px;
  height: 32px;
}
.hero-actions {
  margin-top: 18px;
  gap: 18px;
}
.hero-actions .row {
  gap: 6px;
}
.stats {
  margin: 32px 0 0;
  display: flex;
  gap: 36px;
}
.stats dt {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.03em;
}
.stats dd {
  margin: 0;
  font-size: 0.8rem;
  color: var(--muted);
}
.hero-visual {
  position: relative;
}
.feed {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 3.3;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}
.feed-img {
  position: absolute;
  inset: 0;
}
.feed-top {
  position: absolute;
  top: 14px;
  left: 14px;
}
.rec {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff5a4f;
  animation: blink 1.4s infinite;
}
@keyframes blink {
  50% { opacity: 0.25; }
}
.feed-panel {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 14px;
  background: rgba(255, 255, 255, 0.94);
  border-radius: 12px;
  padding: 12px 14px;
  display: grid;
  gap: 4px;
}
.feed-panel strong {
  color: var(--ink);
}
.float {
  position: absolute;
  left: -36px;
  top: 34%;
  padding: 12px 14px;
  display: grid;
  gap: 6px;
  box-shadow: var(--shadow-lg);
  max-width: 220px;
}
.float strong {
  color: var(--ink);
}
.filters {
  gap: 8px;
  margin-bottom: 22px;
}
.count {
  margin-left: auto;
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 22px;
}
.empty {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.how {
  background: var(--surface);
  border-block: 1px solid var(--line);
}
.features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}
.feature {
  display: grid;
  gap: 10px;
  align-content: start;
}
.ficon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--green-100);
  color: var(--green-800);
}
.cta {
  margin-top: 28px;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  background: var(--green-50);
  border-color: var(--green-100);
}
@media (max-width: 980px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
  .float {
    left: 12px;
    top: 12px;
    display: none;
  }
  .features {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 560px) {
  .features {
    grid-template-columns: 1fr;
  }
  .stats {
    gap: 20px;
  }
  .search .btn-primary {
    padding: 0 14px;
  }
}
</style>
