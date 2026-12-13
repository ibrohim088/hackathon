<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Flag, X, Lock, CheckCircle2, Copy } from 'lucide-vue-next'
import { destinations, REPORT_CATEGORIES, type ReportCategory } from '../data/mock'
import { addReport, reportModal } from '../store/reports'
import FileDrop, { type DroppedFile } from './FileDrop.vue'

const destinationId = ref('')
const category = ref<ReportCategory | ''>('')
const description = ref('')
const contact = ref('')
const files = ref<DroppedFile[]>([])
const submitting = ref(false)
const done = ref<string | null>(null)
const copied = ref(false)
const tried = ref(false)

watch(
  () => reportModal.open,
  (open) => {
    if (!open) return
    destinationId.value = reportModal.destinationId
    category.value = reportModal.category
    description.value = ''
    contact.value = ''
    files.value = []
    done.value = null
    tried.value = false
    copied.value = false
  },
)

const valid = computed(() => destinationId.value && category.value && description.value.trim().length >= 10)
const destName = computed(() => destinations.find((d) => d.id === destinationId.value)?.name ?? '')

function close() {
  reportModal.open = false
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && reportModal.open && close()
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function submit() {
  tried.value = true
  if (!valid.value) return
  submitting.value = true
  window.setTimeout(() => {
    const r = addReport({
      destinationId: destinationId.value,
      category: category.value as ReportCategory,
      description: description.value.trim(),
      contact: contact.value.trim() || undefined,
      evidence: files.value.map((f) => ({ name: f.file.name, type: f.file.type, size: f.file.size, url: f.url })),
    })
    done.value = r.id
    submitting.value = false
  }, 700)
}

async function copy() {
  if (!done.value) return
  try {
    await navigator.clipboard.writeText(done.value)
    copied.value = true
  } catch {
    /* clipboard unavailable */
  }
}
</script>

<template>
  <Transition name="fade">
    <div v-if="reportModal.open" class="backdrop" @mousedown.self="close">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="report-title">
        <header class="mhead">
          <div class="row">
            <span class="ic"><Flag :size="18" /></span>
            <div>
              <h3 id="report-title">Report incorrect information</h3>
              <p class="xs muted row"><Lock :size="12" />Private: visible only to Boramizmi administrators, never on public pages.</p>
            </div>
          </div>
          <button class="btn btn-ghost btn-icon" aria-label="Close" @click="close"><X :size="18" /></button>
        </header>

        <div v-if="done" class="success">
          <CheckCircle2 :size="44" class="ok" />
          <h3>Report submitted</h3>
          <p class="small muted">Thank you. Our team will review your report about <strong>{{ destName }}</strong>. Keep this reference ID:</p>
          <button class="rid mono" @click="copy">{{ done }} <Copy :size="14" /></button>
          <p v-if="copied" class="xs ok">Copied to clipboard</p>
          <p class="xs muted">Demo: the report is stored in this browser and can be viewed on the admin dashboard.</p>
          <div class="row wrap center">
            <button class="btn btn-outline" @click="close">Close</button>
            <RouterLink to="/admin" class="btn btn-primary" @click="close">Open admin dashboard</RouterLink>
          </div>
        </div>

        <form v-else class="mbody" @submit.prevent="submit">
          <div class="two-col">
            <div class="field">
              <label for="r-dest">Destination</label>
              <select id="r-dest" v-model="destinationId" class="input">
                <option value="" disabled>Select a destination</option>
                <option v-for="d in destinations" :key="d.id" :value="d.id">{{ d.name }}</option>
              </select>
              <span v-if="tried && !destinationId" class="err xs">Choose a destination.</span>
            </div>
            <div class="field">
              <label for="r-cat">Issue category</label>
              <select id="r-cat" v-model="category" class="input">
                <option value="" disabled>Select an issue</option>
                <option v-for="c in REPORT_CATEGORIES" :key="c" :value="c">{{ c }}</option>
              </select>
              <span v-if="tried && !category" class="err xs">Choose an issue category.</span>
            </div>
          </div>
          <div class="field">
            <label for="r-desc">Description</label>
            <textarea id="r-desc" v-model="description" class="input" placeholder="What did you see, and when? E.g. “The pool was closed for maintenance on 12 Dec at 11:00 but Instagram said open.”" />
            <span v-if="tried && description.trim().length < 10" class="err xs">Please describe the issue (at least 10 characters).</span>
          </div>
          <div class="field">
            <span class="label">Evidence (optional)</span>
            <FileDrop v-model="files" label="Add photos or videos as evidence" />
          </div>
          <div class="field">
            <label for="r-contact">Contact details (optional)</label>
            <input id="r-contact" v-model="contact" class="input" placeholder="Email or phone, only if you want a follow-up" />
          </div>
          <div class="row between wrap actions">
            <p class="xs muted">Reports are investigated by our team and are never published.</p>
            <div class="row">
              <button type="button" class="btn btn-outline" @click="close">Cancel</button>
              <button class="btn btn-primary" :disabled="submitting">
                <span v-if="submitting">Submitting…</span><template v-else><Flag :size="16" />Submit report</template>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(6, 20, 15, 0.5);
  display: grid;
  place-items: center;
  padding: 16px;
  overflow-y: auto;
}
.modal {
  width: min(640px, 100%);
  background: #fff;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  max-height: calc(100vh - 32px);
  overflow-y: auto;
}
.mhead {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding: 20px 20px 16px;
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 1;
}
.mhead .row { gap: 12px; align-items: flex-start; }
.mhead p.row { gap: 5px; margin-top: 3px; align-items: center; }
.ic {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--bad-bg);
  color: var(--bad);
  flex-shrink: 0;
}
.mbody { padding: 20px; display: grid; gap: 16px; }
.err { color: var(--bad); }
.actions { gap: 12px; padding-top: 4px; }
.success { padding: 36px 24px; display: grid; justify-items: center; text-align: center; gap: 10px; }
.ok { color: var(--ok); }
.rid {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1.15rem;
  padding: 10px 16px;
  border-radius: 10px;
  border: 1px dashed var(--green-700);
  background: var(--green-50);
  color: var(--green-900);
  cursor: pointer;
}
.center { justify-content: center; margin-top: 8px; }
</style>
