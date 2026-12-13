<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ShieldCheck, Video, VideoOff, Users, ScanEye, Eye, EyeOff, WifiOff } from 'lucide-vue-next'
import type { Camera } from '../data/mock'
import ShotImg from './ShotImg.vue'
import FacilityPill from './FacilityPill.vue'

const props = defineProps<{ cameras: Camera[]; destination: string }>()
const selectedId = ref(props.cameras[0]!.id)
const cam = computed(() => props.cameras.find((c) => c.id === selectedId.value)!)
const overlay = ref(true)

const clock = ref(new Date())
const jitter = ref(0)
let t1 = 0
let t2 = 0
onMounted(() => {
  t1 = window.setInterval(() => (clock.value = new Date()), 1000)
  t2 = window.setInterval(() => (jitter.value = Math.round(Math.random() * 4 - 2)), 3000)
})
onBeforeUnmount(() => {
  clearInterval(t1)
  clearInterval(t2)
})
watch(selectedId, () => (jitter.value = 0))

const people = computed(() => Math.max(0, cam.value.people + jitter.value))
const stamp = computed(() => clock.value.toLocaleString('en-GB', { hour12: false }).replace(',', ''))
</script>

<template>
  <div class="cctv">
    <div class="screen">
      <div class="viewport">
        <template v-if="cam.online">
          <Transition name="fade" mode="out-in">
            <ShotImg :key="cam.id" :shot="cam.shot" :alt="`${cam.zone} simulated camera view`" class="feed" eager />
          </Transition>
          <div class="scan" />
          <template v-if="overlay">
            <div v-for="(b, i) in cam.boxes" :key="cam.id + i" class="box" :style="{ left: b.x + '%', top: b.y + '%', width: b.w + '%', height: b.h + '%' }">
              <span>person · anon</span>
            </div>
          </template>
        </template>
        <div v-else class="offline">
          <WifiOff :size="34" />
          <strong>Signal lost</strong>
          <span class="xs">Camera offline in this demo scenario. Last frame received 42 min ago.</span>
        </div>

        <div class="hud top">
          <span class="tag demo"><span class="rec" />SIMULATED DEMO FEED</span>
          <span class="tag mono">{{ cam.name }} · {{ stamp }}</span>
        </div>
        <div class="hud bottom">
          <span class="tag"><ShieldCheck :size="13" />AI privacy masking active</span>
          <span class="tag">{{ destination }} — {{ cam.zone }}</span>
        </div>
      </div>

      <div class="info">
        <div class="metric">
          <span class="xs muted">Camera status</span>
          <span class="row strong" :class="cam.online ? 'ok' : 'bad'">
            <component :is="cam.online ? Video : VideoOff" :size="16" />{{ cam.online ? 'Online (simulated)' : 'Offline' }}
          </span>
        </div>
        <div class="metric">
          <span class="xs muted">Crowd detection</span>
          <span class="row strong"><Users :size="16" />{{ cam.online ? `${people} people detected` : '—' }}</span>
        </div>
        <div class="metric">
          <span class="xs muted">{{ cam.zone }} availability</span>
          <FacilityPill :status="cam.online ? cam.facilityStatus : 'UNKNOWN'" />
        </div>
        <div class="metric">
          <span class="xs muted">Last analysis</span>
          <span class="strong mono small">{{ cam.online ? clock.toLocaleTimeString('en-GB') : '42 min ago' }}</span>
        </div>
        <button class="btn btn-outline btn-sm" @click="overlay = !overlay">
          <component :is="overlay ? EyeOff : Eye" :size="15" />{{ overlay ? 'Hide' : 'Show' }} AI overlay
        </button>
      </div>
    </div>

    <aside class="side">
      <p class="label">Camera feeds</p>
      <button v-for="c in cameras" :key="c.id" class="camsel" :class="{ active: c.id === selectedId }" @click="selectedId = c.id">
        <ShotImg :shot="c.shot" :alt="c.zone" class="thumb" />
        <span class="ctext">
          <strong>{{ c.zone }}</strong>
          <span class="xs muted">{{ c.name }} · {{ c.online ? 'online' : 'offline' }}</span>
        </span>
        <span class="led" :class="{ off: !c.online }" />
      </button>
      <div class="privacy">
        <ScanEye :size="18" />
        <p class="xs">
          <strong>Privacy indicator.</strong> The intended system converts footage into anonymized counts and facility states. Faces and bodies are
          masked; identifiable visitor footage is never shown or stored.
        </p>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.cctv {
  display: grid;
  grid-template-columns: 1fr 290px;
  gap: 18px;
}
.screen {
  background: #0c1411;
  border-radius: var(--radius);
  overflow: hidden;
}
.viewport {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #000;
}
.feed {
  position: absolute;
  inset: 0;
}
.scan {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.08) 0 1px, transparent 1px 3px);
  mix-blend-mode: multiply;
}
.box {
  position: absolute;
  border: 1.5px solid #6ee7b7;
  background: rgba(110, 231, 183, 0.12);
  backdrop-filter: blur(6px);
  border-radius: 3px;
}
.box span {
  position: absolute;
  top: -17px;
  left: -1px;
  font: 600 9px/1 var(--mono);
  background: #6ee7b7;
  color: #06231a;
  padding: 3px 4px;
  white-space: nowrap;
  border-radius: 2px;
}
.hud {
  position: absolute;
  left: 12px;
  right: 12px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.hud.top { top: 12px; }
.hud.bottom { bottom: 12px; }
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: 600 11px/1 var(--mono);
  color: #fff;
  background: rgba(0, 0, 0, 0.62);
  padding: 6px 8px;
  border-radius: 6px;
}
.tag.demo {
  background: #f59e0b;
  color: #1c1300;
}
.rec {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #b91c1c;
  animation: blink 1.2s infinite;
}
@keyframes blink { 50% { opacity: 0.2; } }
.offline {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  color: #9aa7a1;
  text-align: center;
  padding: 20px;
  background: repeating-linear-gradient(45deg, #111a16 0 12px, #0d1512 12px 24px);
}
.offline strong { color: #fff; }
.info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 26px;
  padding: 14px 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-top: 0;
  border-radius: 0 0 var(--radius) var(--radius);
}
.info .btn { margin-left: auto; }
.metric { display: grid; gap: 3px; }
.strong { font-weight: 600; color: var(--ink); gap: 6px; }
.strong.ok { color: var(--ok); }
.strong.bad { color: var(--bad); }
.side { display: grid; gap: 8px; align-content: start; }
.camsel {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: #fff;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, background 0.15s;
}
.camsel:hover { border-color: var(--line-strong); }
.camsel.active { border-color: var(--green-700); background: var(--green-50); }
.thumb { width: 64px; height: 44px; border-radius: 8px; flex-shrink: 0; }
.ctext { display: grid; flex: 1; font-size: 0.86rem; }
.ctext strong { color: var(--ink); font-weight: 600; }
.led { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 3px #dcfce7; }
.led.off { background: #ef4444; box-shadow: 0 0 0 3px #fee2e2; }
.privacy {
  margin-top: 6px;
  display: flex;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--green-50);
  border: 1px solid var(--green-100);
  color: var(--green-900);
}
.privacy svg { flex-shrink: 0; margin-top: 2px; }
@media (max-width: 900px) {
  .cctv { grid-template-columns: 1fr; }
  .side { grid-template-columns: 1fr 1fr; }
  .side .label, .privacy { grid-column: 1 / -1; }
}
@media (max-width: 520px) {
  .side { grid-template-columns: 1fr; }
  .info .btn { margin-left: 0; }
}
</style>
