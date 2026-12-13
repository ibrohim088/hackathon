<script setup lang="ts">
import { computed } from 'vue'
import { Users } from 'lucide-vue-next'
import type { CrowdLevel } from '../data/mock'

const props = defineProps<{ level: CrowdLevel; occupancy: number; compact?: boolean }>()
const tone = computed(() => ({ Low: 'ok', Moderate: 'warn', High: 'bad' })[props.level])
</script>

<template>
  <div class="crowd" :class="[tone, { compact }]">
    <div class="row between">
      <span class="row lbl"><Users :size="compact ? 14 : 16" />{{ level }} crowd</span>
      <span class="pct">{{ occupancy }}%</span>
    </div>
    <div class="track"><div class="fill" :style="{ width: occupancy + '%' }" /></div>
  </div>
</template>

<style scoped>
.lbl {
  gap: 6px;
  font-weight: 560;
  font-size: 0.85rem;
  color: var(--ink);
}
.pct {
  font-weight: 650;
  font-size: 0.85rem;
}
.track {
  margin-top: 6px;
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
.ok .fill { background: #2f9a6a; }
.warn .fill { background: #d89216; }
.bad .fill { background: #d0493b; }
.ok .pct { color: var(--ok); }
.warn .pct { color: var(--warn); }
.bad .pct { color: var(--bad); }
.compact .lbl, .compact .pct { font-size: 0.8rem; }
</style>
