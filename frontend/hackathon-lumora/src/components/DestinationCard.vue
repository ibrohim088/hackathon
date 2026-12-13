<script setup lang="ts">
import { computed } from 'vue'
import { MapPin, Waves, Coffee, Clock, ArrowRight } from 'lucide-vue-next'
import { totalScore, type Destination } from '../data/mock'
import ShotImg from './ShotImg.vue'
import ScoreRing from './ScoreRing.vue'
import CrowdMeter from './CrowdMeter.vue'
import FacilityPill from './FacilityPill.vue'
import { ago } from '../utils'

const props = defineProps<{ d: Destination }>()
const score = computed(() => totalScore(props.d.score))
const pool = computed(() => props.d.facilities.find((f) => f.key === 'pool')!)
const cafe = computed(() => props.d.facilities.find((f) => f.key === 'cafe')!)
</script>

<template>
  <RouterLink :to="`/destination/${d.id}`" class="card dcard">
    <div class="media">
      <ShotImg :shot="d.cover" :alt="d.name" class="img" />
      <span class="pill pill-dark cat">{{ d.category }}</span>
      <div class="score">
        <ScoreRing :score="score" :size="50" :stroke="5" />
      </div>
    </div>
    <div class="body">
      <div>
        <h3>{{ d.name }}</h3>
        <p class="row muted small loc"><MapPin :size="14" />{{ d.location }}</p>
      </div>
      <CrowdMeter :level="d.crowd.level" :occupancy="d.crowd.occupancy" compact />
      <div class="facilities">
        <div class="fac"><Waves :size="15" /><span>Pool</span><FacilityPill :status="pool.status" /></div>
        <div class="fac"><Coffee :size="15" /><span>Café</span><FacilityPill :status="cafe.status" /></div>
      </div>
      <div class="row between foot xs">
        <span class="row muted"><Clock :size="13" />Updated {{ ago(d.lastUpdatedMinutes) }} · demo</span>
        <span class="row more">Promise vs Reality {{ score }}<ArrowRight :size="14" /></span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.dcard {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s;
}
.dcard:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
  border-color: var(--line-strong);
}
.dcard:hover :deep(img) {
  scale: 1.04;
}
.media {
  position: relative;
  aspect-ratio: 16 / 10;
}
.img {
  position: absolute;
  inset: 0;
}
.cat {
  position: absolute;
  top: 12px;
  left: 12px;
}
.score {
  position: absolute;
  right: 12px;
  bottom: -25px;
  background: #fff;
  border-radius: 50%;
  padding: 3px;
  box-shadow: var(--shadow);
}
.body {
  padding: 18px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
}
h3 {
  padding-right: 52px;
}
.loc {
  margin-top: 4px;
  gap: 5px;
}
.facilities {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.fac {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: var(--ink);
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--neutral-50);
  flex-wrap: wrap;
}
.fac span:first-of-type {
  margin-right: auto;
}
.foot {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  gap: 5px;
}
.foot .row {
  gap: 5px;
}
.more {
  color: var(--green-800);
  font-weight: 600;
}
</style>
