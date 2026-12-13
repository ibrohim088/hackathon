<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCcw, Hand, Glasses, Calendar, Play, Pause, Navigation } from 'lucide-vue-next'
import type { VrScene } from '../data/mock'
import ShotImg from './ShotImg.vue'
import { fmtDate } from '../utils'

// Lightweight "panorama": a zoomed scene you can drag / keyboard-pan around, with hotspots
// linking scenes. No 3D engine — this is a demonstration visualization.
const props = defineProps<{ scenes: VrScene[] }>()

const idx = ref(0)
const scene = computed(() => props.scenes[idx.value]!)
const root = ref<HTMLElement | null>(null)
const view = ref<HTMLElement | null>(null)
const isFs = ref(false)
const zoom = ref(1.8)
const px = ref(30)
const py = ref(50)
const auto = ref(true)
const dragging = ref(false)
const loading = ref(false)

const isRoom = computed(() => scene.value.shot.src.includes('vr-room'))
const isCctv = computed(() => scene.value.shot.src.includes('/cctv-'))
const minZoom = computed(() => 1.4)

function clamp() {
  zoom.value = Math.min(3.2, Math.max(minZoom.value, zoom.value))
  const k = 1 - 1 / zoom.value
  const maxX = 100
  const minY = isCctv.value ? (0.06 / k) * 100 : 0
  px.value = Math.min(maxX, Math.max(0, px.value))
  py.value = Math.min(100, Math.max(minY, py.value))
}

function reset() {
  const [ox = 50, oy = 50] = (scene.value.shot.origin ?? '50% 50%').split(' ').map(parseFloat)
  zoom.value = isRoom.value ? 1.4 : 1.8
  px.value = ox
  py.value = oy
  clamp()
}

function go(i: number) {
  if (i === idx.value) return
  loading.value = true
  window.setTimeout(() => {
    idx.value = i
    reset()
    loading.value = false
  }, 280)
}

// Hotspots: other scenes, placed at fixed points inside the image.
const spots = [
  { x: 0.72, y: 0.55 },
  { x: 0.28, y: 0.62 },
  { x: 0.5, y: 0.75 },
]
const hotspots = computed(() => {
  const others = props.scenes.map((s, i) => ({ s, i })).filter((o) => o.i !== idx.value)
  return others.map((o, n) => {
    const p = spots[n % spots.length]!
    const hx = p.x
    const left = (hx * zoom.value - (px.value / 100) * (zoom.value - 1)) * 100
    const top = (p.y * zoom.value - (py.value / 100) * (zoom.value - 1)) * 100
    return { ...o, left, top, visible: left > 4 && left < 92 && top > 12 && top < 86 }
  })
})

let last: { x: number; y: number } | null = null
function down(e: PointerEvent) {
  dragging.value = true
  auto.value = false
  last = { x: e.clientX, y: e.clientY }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  if (!dragging.value || !last || !view.value) return
  const r = view.value.getBoundingClientRect()
  const k = zoom.value - 1 || 1
  px.value -= ((e.clientX - last.x) / r.width) * (100 / k)
  py.value -= ((e.clientY - last.y) / r.height) * (100 / k)
  last = { x: e.clientX, y: e.clientY }
  clamp()
}
function up() {
  dragging.value = false
  last = null
}
function wheel(e: WheelEvent) {
  zoom.value += e.deltaY < 0 ? 0.15 : -0.15
  clamp()
}
function key(e: KeyboardEvent) {
  const step = 6
  if (e.key === 'ArrowLeft') px.value -= step
  else if (e.key === 'ArrowRight') px.value += step
  else if (e.key === 'ArrowUp') py.value -= step
  else if (e.key === 'ArrowDown') py.value += step
  else if (e.key === '+' || e.key === '=') zoom.value += 0.2
  else if (e.key === '-') zoom.value -= 0.2
  else return
  e.preventDefault()
  auto.value = false
  clamp()
}

let dir = 1
let raf = 0
function tick() {
  if (auto.value && !dragging.value && !loading.value) {
    const before = px.value
    px.value += 0.04 * dir
    clamp()
    if (px.value === before) dir *= -1
  }
  raf = requestAnimationFrame(tick)
}

async function toggleFs() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await root.value?.requestFullscreen?.()
}
const onFs = () => (isFs.value = document.fullscreenElement === root.value)

onMounted(() => {
  reset()
  raf = requestAnimationFrame(tick)
  document.addEventListener('fullscreenchange', onFs)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  document.removeEventListener('fullscreenchange', onFs)
})
watch(() => props.scenes, () => ((idx.value = 0), reset()))

const bg = computed(() => ({
  backgroundImage: `url(${scene.value.shot.src})`,
  backgroundSize: `${zoom.value * 100}% auto`,
  backgroundPosition: `${px.value}% ${py.value}%`,
}))
</script>

<template>
  <div ref="root" class="vr" :class="{ fs: isFs }">
    <div
      ref="view"
      class="view"
      :class="{ dragging }"
      tabindex="0"
      aria-label="Interactive scene. Drag or use arrow keys to look around."
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
      @wheel.prevent="wheel"
      @keydown="key"
    >
      <div class="pano" :style="bg" :class="{ blur: loading }" />
      <div class="vignette" />
      <template v-if="!loading">
        <button
          v-for="h in hotspots"
          v-show="h.visible"
          :key="h.s.id"
          class="hotspot"
          :style="{ left: h.left + '%', top: h.top + '%' }"
          @pointerdown.stop
          @click="go(h.i)"
        >
          <span class="ping" /><Navigation :size="13" />{{ h.s.kind }}
        </button>
      </template>

      <div class="hud tl">
        <span class="badge"><Glasses :size="14" />Demonstration visualization</span>
      </div>
      <div class="hud tr">
        <button class="ctl" :aria-label="auto ? 'Pause auto-look' : 'Start auto-look'" @pointerdown.stop @click="auto = !auto">
          <component :is="auto ? Pause : Play" :size="16" />
        </button>
        <button class="ctl" aria-label="Zoom in" @pointerdown.stop @click="(zoom += 0.25), clamp()"><ZoomIn :size="16" /></button>
        <button class="ctl" aria-label="Zoom out" @pointerdown.stop @click="(zoom -= 0.25), clamp()"><ZoomOut :size="16" /></button>
        <button class="ctl" aria-label="Reset view" @pointerdown.stop @click="reset"><RotateCcw :size="16" /></button>
        <button class="ctl" :aria-label="isFs ? 'Exit fullscreen' : 'Fullscreen'" @pointerdown.stop @click="toggleFs">
          <component :is="isFs ? Minimize2 : Maximize2" :size="16" />
        </button>
      </div>
      <div class="hud bl">
        <strong>{{ scene.name }}</strong>
        <span class="row xs"><Calendar :size="12" />Captured {{ fmtDate(scene.captured) }} · {{ scene.capturedBy }}</span>
      </div>
      <div class="hud br xs"><Hand :size="14" />Drag, scroll or use arrow keys</div>
    </div>

    <div class="scenes">
      <button v-for="(s, i) in scenes" :key="s.id" class="scene" :class="{ active: i === idx }" @click="go(i)">
        <ShotImg :shot="{ ...s.shot, zoom: 1.6 }" :alt="s.name" class="sthumb" />
        <span class="sl">
          <strong>{{ s.kind }}</strong>
          <span class="xs muted">{{ fmtDate(s.captured) }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.vr { display: grid; gap: 12px; }
.vr.fs { background: #000; padding: 16px; grid-template-rows: 1fr auto; }
.view {
  position: relative;
  aspect-ratio: 16 / 8;
  border-radius: var(--radius);
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  background: #0c1411;
  outline: none;
}
.view:focus-visible { box-shadow: 0 0 0 3px var(--green-600); }
.fs .view { aspect-ratio: auto; height: 100%; }
.view.dragging { cursor: grabbing; }
.pano {
  position: absolute;
  inset: 0;
  background-repeat: no-repeat;
  transition: filter 0.28s, background-size 0.2s;
}
.pano.blur { filter: blur(10px) brightness(0.8); }
.vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.35));
}
.hud { position: absolute; display: flex; align-items: center; gap: 6px; color: #fff; }
.tl { top: 14px; left: 14px; }
.tr { top: 14px; right: 14px; }
.bl { bottom: 14px; left: 14px; flex-direction: column; align-items: flex-start; gap: 2px; text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6); }
.bl .row { gap: 5px; opacity: 0.9; }
.br { bottom: 14px; right: 14px; background: rgba(0, 0, 0, 0.5); padding: 6px 10px; border-radius: 999px; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: 999px;
  background: #f59e0b;
  color: #1c1300;
}
.ctl {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  cursor: pointer;
}
.ctl:hover { background: rgba(0, 0, 0, 0.75); }
.hotspot {
  position: absolute;
  transform: translate(-50%, -50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px 7px 10px;
  border-radius: 999px;
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  background: rgba(6, 35, 26, 0.7);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: background 0.15s;
}
.hotspot:hover { background: var(--green-700); }
.ping {
  position: absolute;
  inset: -6px;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.6);
  animation: ping 2s infinite;
  pointer-events: none;
}
@keyframes ping { 0% { opacity: 0.8; transform: scale(0.95); } 100% { opacity: 0; transform: scale(1.25); } }
.scenes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.scene {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: #fff;
  text-align: left;
  cursor: pointer;
}
.scene.active { border-color: var(--green-700); background: var(--green-50); }
.sthumb { width: 56px; height: 42px; border-radius: 8px; flex-shrink: 0; }
.sl { display: grid; font-size: 0.85rem; }
.sl strong { color: var(--ink); font-weight: 600; }
.fs .scene { background: #111; border-color: #333; }
.fs .sl strong { color: #fff; }
@media (max-width: 760px) {
  .view { aspect-ratio: 4 / 3; }
  .scenes { grid-template-columns: 1fr 1fr; }
  .br { display: none; }
}
</style>
