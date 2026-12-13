<script setup lang="ts">
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ReportModal from './components/ReportModal.vue'
</script>

<template>
  <div class="demo-banner">
    Hackathon prototype · All CCTV feeds, AI results, scores and VR scenes are <strong>simulated demonstrations</strong>, not live data.
  </div>
  <AppHeader />
  <main>
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
  <ReportModal />
</template>

<style scoped>
.demo-banner {
  background: var(--green-950);
  color: #cfe5da;
  font-size: 0.78rem;
  text-align: center;
  padding: 7px 16px;
}
.demo-banner strong {
  color: #fff;
  font-weight: 600;
}
main {
  min-height: 70vh;
}
</style>
