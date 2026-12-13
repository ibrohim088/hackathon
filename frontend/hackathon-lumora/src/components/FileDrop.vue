<script setup lang="ts">
import { ref } from 'vue'
import { UploadCloud, FileVideo, X } from 'lucide-vue-next'
import { fmtSize } from '../utils'

export interface DroppedFile {
  file: File
  url: string
}

const props = withDefaults(defineProps<{ accept?: string; label?: string; hint?: string; max?: number }>(), {
  accept: 'image/*,video/*',
  label: 'Drag & drop files here',
  hint: 'JPG, PNG, WEBP, GIF, MP4, MOV, WEBM · up to 50 MB each',
  max: 8,
})
const files = defineModel<DroppedFile[]>({ default: () => [] })
const over = ref(false)
const error = ref('')
const input = ref<HTMLInputElement | null>(null)

function matches(f: File) {
  return props.accept.split(',').some((a) => {
    const t = a.trim()
    return t.endsWith('/*') ? f.type.startsWith(t.slice(0, -1)) : f.type === t || f.name.toLowerCase().endsWith(t)
  })
}

function add(list: FileList | null) {
  error.value = ''
  if (!list) return
  const next = [...files.value]
  for (const f of Array.from(list)) {
    if (!matches(f)) {
      error.value = `“${f.name}” is not a supported image or video format.`
      continue
    }
    if (f.size > 50 * 1024 * 1024) {
      error.value = `“${f.name}” is larger than 50 MB.`
      continue
    }
    if (next.length >= props.max) {
      error.value = `Up to ${props.max} files.`
      break
    }
    next.push({ file: f, url: URL.createObjectURL(f) })
  }
  files.value = next
}
function onDrop(e: DragEvent) {
  over.value = false
  add(e.dataTransfer?.files ?? null)
}
function remove(i: number) {
  files.value = files.value.filter((_, j) => j !== i)
}
</script>

<template>
  <div>
    <div
      class="drop"
      :class="{ over }"
      role="button"
      tabindex="0"
      @click="input?.click()"
      @keydown.enter.prevent="input?.click()"
      @keydown.space.prevent="input?.click()"
      @dragover.prevent="over = true"
      @dragleave.prevent="over = false"
      @drop.prevent="onDrop"
    >
      <UploadCloud :size="26" />
      <strong>{{ label }}</strong>
      <span class="xs muted">or <u>browse files</u> · {{ hint }}</span>
      <input ref="input" type="file" multiple :accept="accept" hidden @change="add(($event.target as HTMLInputElement).files); ($event.target as HTMLInputElement).value = ''" />
    </div>
    <p v-if="error" class="err xs">{{ error }}</p>
    <ul v-if="files.length" class="list">
      <li v-for="(f, i) in files" :key="f.url">
        <img v-if="f.file.type.startsWith('image/')" :src="f.url" :alt="f.file.name" />
        <video v-else-if="f.file.type.startsWith('video/')" :src="f.url" muted />
        <span v-else class="ph"><FileVideo :size="18" /></span>
        <span class="fmeta"><span class="fname">{{ f.file.name }}</span><span class="xs muted">{{ fmtSize(f.file.size) }}</span></span>
        <button type="button" class="btn btn-ghost btn-icon rm" :aria-label="`Remove ${f.file.name}`" @click="remove(i)"><X :size="15" /></button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.drop {
  display: grid;
  justify-items: center;
  gap: 6px;
  text-align: center;
  padding: 26px 16px;
  border: 1.5px dashed var(--line-strong);
  border-radius: 14px;
  background: var(--neutral-50);
  color: var(--green-800);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.drop:hover,
.drop.over {
  border-color: var(--green-700);
  background: var(--green-50);
}
.drop strong { color: var(--ink); font-size: 0.92rem; }
.err { color: var(--bad); margin-top: 6px; }
.list { list-style: none; padding: 0; margin: 10px 0 0; display: grid; gap: 6px; }
.list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
}
.list img,
.list video,
.ph {
  width: 48px;
  height: 36px;
  border-radius: 6px;
  object-fit: cover;
  background: #eee;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.fmeta { display: grid; flex: 1; min-width: 0; }
.fname { font-size: 0.85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); }
.rm { width: 30px; height: 30px; }
</style>
