<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Compass, ScanEye, LayoutDashboard, Menu, X, Flag } from 'lucide-vue-next'
import Logo from './Logo.vue'
import { openReport } from '../store/reports'

const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))

const links = [
  { to: '/', label: 'Discover', icon: Compass },
  { to: '/checker', label: 'AI Checker', icon: ScanEye },
  { to: '/admin', label: 'Admin', icon: LayoutDashboard },
]
function isActive(to: string) {
  return to === '/' ? route.path === '/' || route.path.startsWith('/destination') : route.path.startsWith(to)
}
</script>

<template>
  <header class="header">
    <div class="container bar">
      <RouterLink to="/" class="brand" aria-label="Boramizmi AI home"><Logo /></RouterLink>
      <nav class="nav" :class="{ open }">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="nav-link" :class="{ active: isActive(l.to) }">
          <component :is="l.icon" :size="17" />{{ l.label }}
        </RouterLink>
        <button class="btn btn-primary btn-sm report-btn" @click="openReport()"><Flag :size="15" />Report an issue</button>
      </nav>
      <button class="btn btn-ghost btn-icon menu" :aria-label="open ? 'Close menu' : 'Open menu'" @click="open = !open">
        <X v-if="open" :size="20" /><Menu v-else :size="20" />
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(250, 251, 250, 0.9);
  backdrop-filter: saturate(1.4) blur(10px);
  border-bottom: 1px solid var(--line);
}
.bar {
  height: 66px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nav {
  display: flex;
  align-items: center;
  gap: 4px;
}
.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.92rem;
  font-weight: 520;
  color: var(--text);
  transition: background 0.15s, color 0.15s;
}
.nav-link:hover {
  background: var(--neutral-50);
  color: var(--ink);
}
.nav-link.active {
  background: var(--green-100);
  color: var(--green-900);
}
.report-btn {
  margin-left: 8px;
}
.menu {
  display: none;
}
@media (max-width: 760px) {
  .menu {
    display: inline-flex;
  }
  .nav {
    position: absolute;
    top: 66px;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    padding: 12px 20px 20px;
    background: var(--surface);
    border-bottom: 1px solid var(--line);
    box-shadow: var(--shadow);
    display: none;
  }
  .nav.open {
    display: flex;
  }
  .report-btn {
    margin: 8px 0 0;
  }
}
</style>
