<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue';
import type { UploadFileState } from '../types';
import { useField } from '../composables/useField';

defineOptions({ name: 'MgrUpload' });

const props = withDefaults(
  defineProps<{
    id?: string;
    accept?: string;
    multiple?: boolean;
    /** Per-file ceiling in megabytes. A file over it is named, not silently dropped. */
    maxSizeMb?: number;
    disabled?: boolean;
    invalid?: boolean;
    /** Words under the drop area, e.g. "PNG or PDF, up to 10 MB each". */
    hint?: string;
    browseLabel?: string;
  }>(),
  {
    multiple: false,
    maxSizeMb: 10,
    disabled: false,
    invalid: false,
    hint: '',
    browseLabel: 'browse',
  },
);

const emit = defineEmits<{ change: [files: File[]]; reject: [files: UploadFileState[]] }>();

const generated = useId();
const field = useField(`${generated}-upload`);
/** Inside an MgrFormField the field owns the id, so its <label for> points here. */
const inputId = computed(() => props.id ?? field.id.value);
const isInvalid = computed(() => props.invalid || field.invalid.value);

const entries = ref<UploadFileState[]>([]);
const dragging = ref(false);
const input = useTemplateRef<HTMLInputElement>('inputRef');

const acceptedTypes = computed(() => (props.accept ?? '').split(',').map((type) => type.trim()).filter(Boolean));

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} kB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File): boolean {
  if (acceptedTypes.value.length === 0) return true;
  return acceptedTypes.value.some((rule) => {
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule.toLowerCase());
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

function add(list: FileList | null) {
  if (!list || props.disabled) return;
  const incoming = Array.from(list);
  const accepted: File[] = [];
  const rejected: UploadFileState[] = [];

  for (const file of incoming) {
    if (file.size > props.maxSizeMb * 1024 * 1024) {
      const rejectedEntry: UploadFileState = { file, status: 'rejected', reason: `Larger than ${props.maxSizeMb} MB` };
      rejected.push(rejectedEntry);
      entries.value.push(rejectedEntry);
      continue;
    }
    if (!matchesAccept(file)) {
      const rejectedEntry: UploadFileState = { file, status: 'rejected', reason: 'Not an accepted file type' };
      rejected.push(rejectedEntry);
      entries.value.push(rejectedEntry);
      continue;
    }
    accepted.push(file);
    entries.value.push({ file, status: 'ready' });
  }

  if (rejected.length > 0) emit('reject', rejected);
  if (accepted.length > 0) emit('change', accepted);
}

function onInput(event: Event) {
  add((event.target as HTMLInputElement).files);
  if (input.value) input.value.value = '';
}

function onDrop(event: DragEvent) {
  dragging.value = false;
  add(event.dataTransfer?.files ?? null);
}

const list = computed(() => [...entries.value].filter((entry) => entry.status === 'ready'));
</script>

<template>
  <div class="mgr-upload">
    <div
      class="mgr-upload__zone"
      :class="{ 'mgr-upload__zone--invalid': isInvalid, 'mgr-upload__zone--dragging': dragging }"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <input
        :id="inputId"
        ref="inputRef"
        class="mgr-upload__input"
        type="file"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        :aria-invalid="isInvalid || undefined"
        :aria-labelledby="field.present.value ? undefined : generated + '-title'"
        :aria-describedby="field.describedBy.value"
        @change="onInput"
      />
      <svg class="mgr-upload__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M12 16V5m0 0L8 9m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <p :id="generated + '-title'" class="mgr-upload__title">
        Drop files here, or <span class="mgr-upload__browse">{{ browseLabel }}</span>
      </p>
      <p v-if="hint" class="mgr-upload__hint">{{ hint }}</p>
    </div>

    <ul v-if="list.length > 0" class="mgr-upload__list">
      <li v-for="entry in list" :key="`${entry.file.name}-${entry.file.size}`" class="mgr-upload__item">
        <span class="mgr-upload__name">{{ entry.file.name }}</span>
        <span class="mgr-upload__size">{{ formatSize(entry.file.size) }}</span>
        <button
          class="mgr-upload__remove"
          type="button"
          :aria-label="`Remove ${entry.file.name}`"
          @click="entries = entries.filter((item) => item !== entry)"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>
      </li>
    </ul>

    <p v-if="entries.some((entry) => entry.status === 'rejected')" class="mgr-error" role="alert">
      {{
        entries
          .filter((entry) => entry.status === 'rejected')
          .map((entry) => `${entry.file.name}: ${entry.reason}`)
          .join('. ')
      }}
    </p>
  </div>
</template>

<style scoped>
.mgr-upload {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-8);
  width: 100%;
  font-family: var(--mgr-font-family-sans);
}

.mgr-upload__zone {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--mgr-space-4);
  padding: var(--mgr-space-20) var(--mgr-space-16);
  text-align: center;
  background-color: var(--mgr-color-surface-sunken);
  border: var(--mgr-size-border) dashed var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-md);
  transition: border-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-upload__zone--dragging {
  border-color: var(--mgr-color-accent-base);
  background-color: var(--mgr-color-surface-hover);
}

.mgr-upload__zone--invalid {
  border-color: var(--mgr-color-status-danger-ink);
  border-style: solid;
}

.mgr-upload__zone:has(.mgr-upload__input:focus-visible) {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

/* The native file input is the control: it keeps the platform picker, the
   keyboard behaviour and the announced label. It just paints nothing. */
.mgr-upload__input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.mgr-upload__input:disabled {
  cursor: not-allowed;
}

.mgr-upload__mark {
  width: var(--mgr-size-icon-lg);
  height: var(--mgr-size-icon-lg);
  color: var(--mgr-color-text-tertiary);
}

.mgr-upload__title {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-secondary);
}

.mgr-upload__browse {
  color: var(--mgr-color-accent-base);
  font-weight: var(--mgr-font-weight-medium);
}

.mgr-upload__hint {
  margin: 0;
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-tertiary);
}

.mgr-upload__list {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mgr-upload__item {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-6) var(--mgr-space-8);
  font-size: var(--mgr-font-size-sm);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-sm);
}

.mgr-upload__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--mgr-color-text-primary);
}

.mgr-upload__size {
  flex: none;
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-tertiary);
}

.mgr-upload__remove {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--mgr-space-20);
  height: var(--mgr-space-20);
  padding: 0;
  color: var(--mgr-color-text-tertiary);
  background: none;
  border: 0;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.mgr-upload__remove svg {
  width: var(--mgr-space-12);
  height: var(--mgr-space-12);
}

.mgr-upload__remove:hover {
  color: var(--mgr-color-status-danger-ink);
  background-color: var(--mgr-color-status-danger-surface);
}

.mgr-upload__remove:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}
</style>
