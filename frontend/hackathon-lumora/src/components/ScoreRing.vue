<script setup lang="ts">
import { computed } from 'vue'
import { scoreTone } from '../utils'

const props = withDefaults(defineProps<{ score: number; size?: number; stroke?: number; dark?: boolean }>(), { size: 64, stroke: 6 })
const r = computed(() => (props.size - props.stroke) / 2)
const c = computed(() => 2 * Math.PI * r.value)
const color = computed(() => ({ good: '#1c7357', mid: '#c27a0e', bad: '#c0392b' })[scoreTone(props.score)])
</script>

<template>
  <div class="ring" :style="{ width: size + 'px', height: size + 'px' }" :title="`Promise vs Reality Score: ${score}/100 (demo)`">
    <svg :width="size" :height="size">
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" :stroke="dark ? 'rgba(255,255,255,.18)' : '#e7ebe8'" :stroke-width="stroke" />
      <circle
        :cx="size / 2"
        :cy="size / 2"
        :r="r"
        fill="none"
        :stroke="color"
        :stroke-width="stroke"
        stroke-linecap="round"
        :stroke-dasharray="c"
        :stroke-dashoffset="c * (1 - score / 100)"
        :transform="`rotate(-90 ${size / 2} ${size / 2})`"
        class="arc"
      />
    </svg>
    <span class="val" :class="{ dark }" :style="{ fontSize: size * 0.3 + 'px' }">{{ score }}</span>
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  flex-shrink: 0;
}
.arc {
  transition: stroke-dashoffset 0.8s ease;
}
.val {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.03em;
}
.val.dark {
  color: #fff;
}
</style>
