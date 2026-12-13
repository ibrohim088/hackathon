<script setup lang="ts">
import { computed } from 'vue'
import type { FacilityStatus } from '../data/mock'

const props = defineProps<{ status: FacilityStatus }>()
const cls = computed(
  () => ({ OPEN: 'pill-ok', CLOSED: 'pill-bad', MAINTENANCE: 'pill-warn', UNKNOWN: 'pill-info' })[props.status],
)
</script>

<template>
  <span class="pill" :class="cls"><span class="dot" />{{ status }}</span>
</template>

<style scoped>
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
</style>
