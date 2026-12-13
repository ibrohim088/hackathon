<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
</script>

<template>
  <div class="container section nf">
    <span class="eyebrow">404</span>
    <h1>Page not found</h1>
    <p class="muted">The page you are looking for does not exist.</p>
    <RouterLink to="/" class="btn btn-primary"><ArrowLeft :size="16" />Back to destinations</RouterLink>
  </div>
</template>

<style scoped>
.nf { display: grid; gap: 14px; justify-items: start; padding-block: 90px; }
</style>
