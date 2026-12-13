<script setup lang="ts">
import { computed, ref } from 'vue'
import { Megaphone, Eye, Columns2, Calendar, FileSearch, Flag } from 'lucide-vue-next'
import type { ComparePair } from '../data/mock'
import ShotImg from './ShotImg.vue'
import { fmtDate } from '../utils'
import { openReport } from '../store/reports'

const props = defineProps<{ pairs: ComparePair[]; destinationId: string }>()
const idx = ref(0)
const mode = ref<'advertised' | 'actual' | 'slider'>('slider')
const split = ref(50)
const pair = computed(() => props.pairs[idx.value]!)
const tone = computed(
  () => ({ 'Discrepancy found': 'pill-bad', Consistent: 'pill-ok', 'Partially consistent': 'pill-warn', 'Under review': 'pill-info' })[pair.value.status],
)
</script>

<template>
  <div class="cmp">
    <div class="row wrap between controls">
      <div class="row wrap">
        <button v-for="(p, i) in pairs" :key="p.id" class="chip" :class="{ active: i === idx }" @click="idx = i">{{ p.title }}</button>
      </div>
      <div class="seg" role="tablist" aria-label="Comparison mode">
        <button :class="{ on: mode === 'advertised' }" @click="mode = 'advertised'"><Megaphone :size="15" />Advertised</button>
        <button :class="{ on: mode === 'actual' }" @click="mode = 'actual'"><Eye :size="15" />Actual</button>
        <button :class="{ on: mode === 'slider' }" @click="mode = 'slider'"><Columns2 :size="15" />Compare</button>
      </div>
    </div>

    <div class="stage card">
      <div class="frame">
        <ShotImg v-if="mode !== 'advertised'" :shot="pair.actual.shot" alt="Actual observed photo" class="layer" eager />
        <ShotImg
          v-if="mode !== 'actual'"
          :shot="pair.advertised.shot"
          alt="Advertised promotional photo"
          class="layer"
          eager
          :style="mode === 'slider' ? { clipPath: `inset(0 ${100 - split}% 0 0)` } : {}"
        />
        <template v-if="mode === 'slider'">
          <div class="divider" :style="{ left: split + '%' }"><span class="knob">⟷</span></div>
          <input v-model.number="split" type="range" min="0" max="100" class="range" aria-label="Comparison slider" />
          <span class="corner l pill pill-dark"><Megaphone :size="12" />Advertised</span>
          <span class="corner r pill pill-dark"><Eye :size="12" />Actual observed</span>
        </template>
        <span v-else class="corner l pill pill-dark">{{ mode === 'advertised' ? 'Advertised' : 'Actual observed' }}</span>
      </div>

      <div class="meta">
        <div class="side-meta">
          <p class="label row"><Megaphone :size="15" />Advertised</p>
          <p class="small">{{ pair.advertised.source }}</p>
          <p class="xs muted row"><Calendar :size="13" />Published {{ fmtDate(pair.advertised.date) }}</p>
        </div>
        <div class="side-meta">
          <p class="label row"><Eye :size="15" />Actual</p>
          <p class="small">{{ pair.actual.source }}</p>
          <p class="xs muted row"><Calendar :size="13" />Captured {{ fmtDate(pair.actual.date) }}</p>
        </div>
        <div class="side-meta verdict">
          <p class="label row"><FileSearch :size="15" />Verification status</p>
          <span class="pill" :class="tone">{{ pair.status }}</span>
          <p class="xs">{{ pair.note }}</p>
        </div>
      </div>
    </div>
    <div class="row between wrap foot">
      <p class="xs muted">Demonstration comparison. Advertised images are styled reference photos used to illustrate the feature.</p>
      <button class="btn btn-ghost btn-sm" @click="openReport(destinationId, 'Misleading photographs or videos')"><Flag :size="14" />Report a misleading photo</button>
    </div>
  </div>
</template>

<style scoped>
.controls { gap: 12px; margin-bottom: 14px; }
.controls > .row { gap: 8px; }
.seg {
  display: inline-flex;
  padding: 4px;
  border-radius: 999px;
  background: var(--neutral-50);
  border: 1px solid var(--line);
}
.seg button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 540;
  cursor: pointer;
  color: var(--text);
}
.seg button.on { background: #fff; color: var(--green-900); box-shadow: var(--shadow-sm); }
.stage { display: grid; grid-template-columns: 1.7fr 1fr; overflow: hidden; }
.frame { position: relative; aspect-ratio: 16 / 10; background: #ddd; user-select: none; }
.layer { position: absolute; inset: 0; }
.divider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #fff;
  transform: translateX(-1px);
  pointer-events: none;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
}
.knob {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
  color: var(--green-900);
  box-shadow: var(--shadow);
}
.range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: ew-resize;
  margin: 0;
}
.corner { position: absolute; top: 12px; pointer-events: none; }
.corner.l { left: 12px; }
.corner.r { right: 12px; }
.meta { padding: 20px; display: grid; gap: 16px; align-content: start; border-left: 1px solid var(--line); }
.side-meta { display: grid; gap: 4px; }
.side-meta .row { gap: 6px; }
.verdict { padding-top: 14px; border-top: 1px solid var(--line); gap: 8px; justify-items: start; }
.foot { margin-top: 8px; gap: 8px; }
@media (max-width: 860px) {
  .stage { grid-template-columns: 1fr; }
  .meta { border-left: 0; border-top: 1px solid var(--line); }
}
</style>
