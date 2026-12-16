<script setup lang="ts">
import { computed } from 'vue';
import MgrSelect from './MgrSelect.vue';

defineOptions({ name: 'MgrPagination' });

const props = withDefaults(
  defineProps<{
    page: number;
    pageSize: number;
    total: number;
    pageSizes?: number[];
    /** What is being counted, so the live region says "rows", not "items". */
    noun?: string;
    /** Names the pagination landmark. Two paginations on one page need two names. */
    label?: string;
  }>(),
  { pageSizes: () => [25, 50, 100], noun: 'rows', label: 'Pagination' },
);

const emit = defineEmits<{
  'update:page': [page: number];
  'update:pageSize': [size: number];
}>();

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));
/** The current size is always offered: a control that shows nothing is worse than none. */
const sizes = computed(() => Array.from(new Set([...props.pageSizes, props.pageSize])).sort((a, b) => a - b));
const first = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.pageSize + 1));
const last = computed(() => Math.min(props.page * props.pageSize, props.total));

/**
 * A window of page buttons that never lies about where you are: first, last and
 * a run around the current page, with a gap where pages were skipped.
 */
const pages = computed<(number | 'gap')[]>(() => {
  const count = pageCount.value;
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  const current = props.page;
  const set = new Set<number>([1, count]);
  for (let offset = -1; offset <= 1; offset += 1) {
    const candidate = current + offset;
    if (candidate > 1 && candidate < count) set.add(candidate);
  }
  if (current <= 3) [2, 3, 4].forEach((value) => set.add(value));
  if (current >= count - 2) [count - 1, count - 2, count - 3].forEach((value) => set.add(value));
  const sorted = [...set].filter((value) => value >= 1 && value <= count).sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  let previous = 0;
  for (const value of sorted) {
    if (previous && value - previous > 1) result.push('gap');
    result.push(value);
    previous = value;
  }
  return result;
});

function go(page: number) {
  const next = Math.min(Math.max(1, page), pageCount.value);
  if (next !== props.page) emit('update:page', next);
}

function onSize(value: string | number | null | undefined) {
  if (value === null || value === undefined) return;
  emit('update:pageSize', Number(value));
  emit('update:page', 1);
}
</script>

<template>
  <nav class="mgr-pagination" :aria-label="label">
    <p class="mgr-pagination__count">
      <template v-if="total > 0">{{ first }}–{{ last }} of {{ total }} {{ noun }}</template>
      <template v-else>0 {{ noun }}</template>
    </p>

    <div class="mgr-pagination__pages">
      <button
        class="mgr-pagination__step"
        type="button"
        aria-label="Previous page"
        :disabled="page <= 1"
        @click="go(page - 1)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M9.5 4 5.5 8l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <template v-for="(entry, index) in pages" :key="`${entry}-${index}`">
        <span v-if="entry === 'gap'" class="mgr-pagination__gap" aria-hidden="true">…</span>
        <button
          v-else
          class="mgr-pagination__page"
          :class="{ 'mgr-pagination__page--current': entry === page }"
          type="button"
          :aria-label="`Page ${entry}`"
          :aria-current="entry === page ? 'page' : undefined"
          @click="go(entry)"
        >
          {{ entry }}
        </button>
      </template>

      <button
        class="mgr-pagination__step"
        type="button"
        aria-label="Next page"
        :disabled="page >= pageCount"
        @click="go(page + 1)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M6.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <div class="mgr-pagination__size">
      <MgrSelect
        :model-value="pageSize"
        size="sm"
        aria-label="Rows per page"
        @update:model-value="onSize"
      >
        <option v-for="size in sizes" :key="size" :value="size">{{ size }} per page</option>
      </MgrSelect>
    </div>

    <p class="mgr-visually-hidden" role="status">Page {{ page }} of {{ pageCount }}</p>
  </nav>
</template>

<style scoped>
.mgr-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--mgr-space-12);
  padding: var(--mgr-space-8) var(--mgr-space-12);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-secondary);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-pagination__count {
  margin: 0;
  font-variant-numeric: tabular-nums;
}

.mgr-pagination__pages {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-2);
}

.mgr-pagination__page,
.mgr-pagination__step {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--mgr-size-control-sm);
  height: var(--mgr-size-control-sm);
  padding: 0 var(--mgr-space-6);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-secondary);
  background: none;
  border: var(--mgr-size-border) solid transparent;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
  transition:
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-pagination__page:hover:not(.mgr-pagination__page--current),
.mgr-pagination__step:hover:not(:disabled) {
  background-color: var(--mgr-color-surface-hover);
  color: var(--mgr-color-text-primary);
}

.mgr-pagination__page--current {
  color: var(--mgr-color-accent-on-subtle);
  background-color: var(--mgr-color-accent-subtle);
  border-color: var(--mgr-color-accent-subtle);
  font-weight: var(--mgr-font-weight-medium);
}

.mgr-pagination__page:focus-visible,
.mgr-pagination__step:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-pagination__step svg {
  width: var(--mgr-size-icon-sm);
  height: var(--mgr-size-icon-sm);
}

.mgr-pagination__step:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-pagination__gap {
  padding: 0 var(--mgr-space-2);
  color: var(--mgr-color-text-tertiary);
}

.mgr-pagination__size {
  flex: 0 0 auto;
  width: auto;
  /* Wide enough for «100 per page» and the chevron; a squeezed select shows a
     box with no value, which is worse than no select. */
  min-width: 8.5rem;
}
</style>
