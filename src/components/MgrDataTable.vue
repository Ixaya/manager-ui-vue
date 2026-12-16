<script setup lang="ts">
import { computed } from 'vue';
import type { ManagerListResponse, SortState, TableColumn } from '../types';
import MgrInput from './MgrInput.vue';
import MgrTable from './MgrTable.vue';

defineOptions({ name: 'MgrDataTable' });

/**
 * The list screen of a Manager module: a search box, the rows, and the footer
 * that says how many there are.
 *
 * It is wired to the shape the API already returns — `{ data, total, filtered }`.
 * `total` ignores the search and `filtered` counts what it matched, so when the
 * two differ the header says so in words: a list that silently shows 12 of 4,000
 * is a list where somebody concludes the data is missing.
 *
 * Paging is the server's: `total` is always passed down, so the table asks
 * instead of sorting one page and lying about it.
 */
const props = withDefaults(
  defineProps<{
    result: ManagerListResponse;
    columns: TableColumn[];
    /** Names the table and its pagination for screen readers. */
    label: string;
    rowKey?: string;
    page?: number;
    pageSize?: number;
    sort?: SortState | null;
    state?: 'ready' | 'loading' | 'empty' | 'error' | 'forbidden';
    searchable?: boolean;
    searchLabel?: string;
    searchPlaceholder?: string;
    /** What is being counted: "users", "invoices", "modules". */
    noun?: string;
    density?: 'default' | 'compact';
  }>(),
  {
    rowKey: 'id',
    page: 1,
    pageSize: 25,
    sort: null,
    state: 'ready',
    searchable: true,
    searchLabel: 'Search',
    searchPlaceholder: 'Search',
    noun: 'rows',
    density: 'default',
  },
);

const search = defineModel<string>('search', { default: '' });

const emit = defineEmits<{
  'update:page': [page: number];
  'update:pageSize': [size: number];
  'update:sort': [sort: SortState];
  activate: [row: Record<string, unknown>];
  'state-action': [];
}>();

const filtered = computed(() => props.result.filtered ?? props.result.data.length);
const narrowed = computed(() => props.result.filtered !== undefined && filtered.value < props.result.total);

const summary = computed(() => {
  const total = props.result.total.toLocaleString('en-US');
  if (props.state !== 'ready') return '';
  if (narrowed.value) {
    return `Showing ${filtered.value.toLocaleString('en-US')} of ${total} ${props.noun}${
      search.value ? ` matching “${search.value}”` : ''
    }`;
  }
  return `${total} ${props.noun}`;
});
</script>

<template>
  <div class="mgr-data-table">
    <div v-if="searchable || $slots.actions" class="mgr-data-table__head">
      <MgrInput
        v-if="searchable"
        v-model="search"
        class="mgr-data-table__search"
        type="search"
        size="sm"
        :aria-label="searchLabel"
        :placeholder="searchPlaceholder"
        @update:model-value="emit('update:page', 1)"
      />
      <div v-if="$slots.actions" class="mgr-data-table__actions"><slot name="actions" /></div>
    </div>

    <p v-if="summary" class="mgr-data-table__summary" role="status">{{ summary }}</p>

    <MgrTable
      :columns="columns"
      :rows="result.data"
      :row-key="rowKey"
      :total="result.total"
      :page="page"
      :page-size="pageSize"
      :sort="sort"
      :state="state"
      :density="density"
      :label="label"
      @update:page="emit('update:page', $event)"
      @update:page-size="emit('update:pageSize', $event)"
      @update:sort="emit('update:sort', $event)"
      @activate="emit('activate', $event)"
      @state-action="emit('state-action')"
    >
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps ?? {}" />
      </template>
    </MgrTable>
  </div>
</template>

<style scoped>
.mgr-data-table {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-8);
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
}

.mgr-data-table__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-8);
}

.mgr-data-table__search {
  max-width: 22rem;
}

.mgr-data-table__actions {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-6);
  margin-left: auto;
}

.mgr-data-table__summary {
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-tertiary);
}
</style>
