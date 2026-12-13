<script setup lang="ts">
import { ShieldCheck } from 'lucide-vue-next'
import Logo from './Logo.vue'
</script>

<template>
  <footer class="footer">
    <div class="container cols">
      <div class="about">
        <Logo light />
        <p class="tag">See the reality before you go.</p>
        <p class="small fine">
          Boramizmi AI monitors recreational destinations with anonymized CCTV analytics, compares advertising with reality and helps
          travellers verify what they see online.
        </p>
      </div>
      <div>
        <h4>Platform</h4>
        <RouterLink to="/">Discover destinations</RouterLink>
        <RouterLink to="/checker">AI Review Checker</RouterLink>
        <RouterLink to="/checker?mode=destination">AI Destination Checker</RouterLink>
        <RouterLink to="/admin">Admin dashboard</RouterLink>
      </div>
      <div>
        <h4>Privacy by design</h4>
        <p class="small fine row-top"><ShieldCheck :size="16" />Visitors are never identifiable. The intended system processes footage into anonymized counts and facility states and does not store identifiable images.</p>
      </div>
    </div>
    <div class="container legal xs">
      Hackathon demonstration · Scores are illustrative, not official certifications · © 2026 Boramizmi AI
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 40px;
  background: var(--green-950);
  color: #b9d2c6;
  padding-top: 48px;
}
.cols {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1.2fr;
  gap: 40px;
  padding-bottom: 36px;
}
.tag {
  margin-top: 14px;
  color: #fff;
  font-weight: 560;
}
.fine {
  margin-top: 8px;
  max-width: 44ch;
  color: #9fbcae;
}
h4 {
  color: #fff;
  font-size: 0.9rem;
  margin-bottom: 12px;
}
a {
  display: block;
  font-size: 0.9rem;
  padding: 3px 0;
  color: #b9d2c6;
}
a:hover {
  color: #fff;
}
.row-top {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.row-top svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: #7fd1a8;
}
.legal {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px 0 22px;
  color: #7f9b8e;
}
@media (max-width: 760px) {
  .cols {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}
</style>
