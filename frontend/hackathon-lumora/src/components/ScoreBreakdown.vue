<script setup lang="ts">
import { SCORE_LABELS, type ScoreBreakdown } from '../data/mock'
import { scoreTone } from '../utils'

defineProps<{ score: ScoreBreakdown }>()
const keys = Object.keys(SCORE_LABELS) as (keyof ScoreBreakdown)[]
</script>

<template>
  <ul class="bars">
    <li v-for="k in keys" :key="k">
      <div class="row between small"><span>{{ SCORE_LABELS[k] }}</span><strong>{{ score[k] }}</strong></div>
      <div class="track"><div class="fill" :class="scoreTone(score[k])" :style="{ width: score[k] + '%' }" /></div>
    </li>
  </ul>
</template>

<style scoped>
.bars {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
}
strong {
  color: var(--ink);
}
.track {
  margin-top: 5px;
  height: 6px;
  border-radius: 99px;
  background: #ebeeec;
  overflow: hidden;
}
.fill {
  height: 100%;
  border-radius: 99px;
  transition: width 0.8s ease;
}
.good { background: var(--green-600); }
.mid { background: #d89216; }
.bad { background: #d0493b; }
</style>
