<script setup lang="ts">
import { computed } from 'vue'
import type { Shot } from '../data/mock'

// Renders a "view" into one of the reference images. The CCTV reference images carry a burned-in
// caption strip at the top, so we always crop far enough to hide it.
const props = defineProps<{ shot: Shot; alt: string; eager?: boolean }>()

const style = computed(() => {
  const [ox = 50, oy = 50] = (props.shot.origin ?? '50% 50%').split(' ').map((v) => parseFloat(v))
  let s = Math.max(props.shot.zoom ?? 1, 1)
  let y = oy / 100
  if (props.shot.src.includes('/cctv-')) {
    s = Math.max(s, 1.1)
    const minY = 0.06 / (1 - 1 / s)
    if (y < minY) y = Math.min(1, minY)
  }
  return {
    transform: `scale(${s})`,
    transformOrigin: `${ox}% ${y * 100}%`,
    filter: props.shot.filter ?? 'none',
  }
})
</script>

<template>
  <div class="shot">
    <img :src="shot.src" :alt="alt" :style="style" :loading="eager ? 'eager' : 'lazy'" draggable="false" />
  </div>
</template>

<style scoped>
.shot {
  position: relative;
  overflow: hidden;
  background: #dfe5e1;
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease, filter 0.4s ease;
  user-select: none;
}
</style>
