<script setup lang="ts">
defineProps<{ light?: boolean }>()
</script>

<template>
  <span class="logo" :class="{ light }">
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" :fill="light ? '#ffffff' : '#0b3326'" />
      <path d="M6 16c3-5 6.5-7.5 10-7.5S23 11 26 16c-3 5-6.5 7.5-10 7.5S9 21 6 16z" fill="none" :stroke="light ? '#0b3326' : '#fff'" stroke-width="2" />
      <circle cx="16" cy="16" r="3.5" fill="#4fb889" />
    </svg>
    <span class="name">Boramizmi <span class="ai">AI</span></span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.name {
  font-weight: 700;
  font-size: 1.08rem;
  letter-spacing: -0.02em;
  color: var(--ink);
}
.ai {
  color: var(--green-600);
}
.light .name {
  color: #fff;
}
.light .ai {
  color: #7fd1a8;
}
</style>
