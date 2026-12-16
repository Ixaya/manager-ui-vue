<script setup lang="ts">
import { computed, ref } from 'vue';
import type { SortState, StateVariant, TableColumn } from '../types';
import MgrPagination from './MgrPagination.vue';
import MgrState from './MgrState.vue';

defineOptions({ name: 'MgrTable' });

/**
 * One table, two modes, decided by one prop.
 *
 * - `total` omitted → the table sorts and pages what it was given (the API
 *   returned everything, or the list is local).
 * - `total` set → the table asks and waits: it sorts/pages only what it holds
 *   and announces the change through `update:sort` / `update:page`.
 *
 * The rule is written down because the alternative — a `serverSide` flag easy to
 * forget — is how a table ends up sorting one page of results and lying about it.
 */
const props = withDefaults(
  defineProps<{
    columns: TableColumn[];
    rows: Record<string, unknown>[];
    /** Unique key of a row. Required for stable focus while paging. */
    rowKey?: string;
    /** Total rows on the server. Omit for client-side sorting and paging. */
    total?: number;
    page?: number;
    pageSize?: number;
    sort?: SortState | null;
    state?: 'ready' | 'loading' | 'empty' | 'error' | 'forbidden';
    density?: 'default' | 'compact';
    stickyHeader?: boolean;
    /** Names the table for screen readers: "Customers", "Invoices, May". */
    label?: string;
  }>(),
  {
    rowKey: 'id',
    page: 1,
    pageSize: 25,
    sort: null,
    state: 'ready',
    density: 'default',
    stickyHeader: true,
    label: '',
  },
);

const emit = defineEmits<{
  'update:page': [page: number];
  'update:pageSize': [size: number];
  'update:sort': [sort: SortState];
  activate: [row: Record<string, unknown>];
  'state-action': [];
}>();

const focused = ref(-1);
const rowElements = ref<HTMLElement[]>([]);

const clientSide = computed(() => props.total === undefined);

const sortedRows = computed(() => {
  if (!props.sort || !clientSide.value) return props.rows;
  const { key, direction } = props.sort;
  const factor = direction === 'asc' ? 1 : -1;
  return [...props.rows].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (left === right) return 0;
    if (left === null || left === undefined) return 1;
    if (right === null || right === undefined) return -1;
    if (typeof left === 'number' && typeof right === 'number') return (left - right) * factor;
    return String(left).localeCompare(String(right), undefined, { numeric: true }) * factor;
  });
});

const visibleRows = computed(() => {
  if (!clientSide.value) return props.rows;
  const start = (props.page - 1) * props.pageSize;
  return sortedRows.value.slice(start, start + props.pageSize);
});

const totalRows = computed(() => props.total ?? props.rows.length);

/** What the body shows when there is nothing to tabulate. */
const emptyVariant = computed<StateVariant | null>(() => {
  if (props.state !== 'ready') return props.state;
  if (visibleRows.value.length === 0) return 'empty';
  return null;
});

const showFooter = computed(() => props.state !== 'error' && props.state !== 'forbidden' && totalRows.value > 0);

const ariaSort = (column: TableColumn) => {
  if (!column.sortable) return undefined;
  if (props.sort?.key !== column.key) return 'none';
  return props.sort.direction === 'asc' ? 'ascending' : 'descending';
};

function toggleSort(column: TableColumn) {
  if (!column.sortable) return;
  const direction = props.sort?.key === column.key && props.sort.direction === 'asc' ? 'desc' : 'asc';
  emit('update:sort', { key: column.key, direction });
  if (clientSide.value) emit('update:page', 1);
}

function keyOf(row: Record<string, unknown>, index: number): string | number {
  const value = row[props.rowKey];
  return typeof value === 'string' || typeof value === 'number' ? value : index;
}

function valueOf(row: Record<string, unknown>, column: TableColumn): string {
  if (column.format) return column.format(row);
  const value = row[column.key];
  return value === null || value === undefined ? '' : String(value);
}

function setRowElement(element: Element | null, index: number) {
  if (element instanceof HTMLElement) rowElements.value[index] = element;
}

/** Arrow keys walk the rows; Enter opens the one you are on. */
function onRowKeydown(event: KeyboardEvent, index: number, row: Record<string, unknown>) {
  const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1 };
  if (event.key in moves) {
    event.preventDefault();
    const next = Math.min(Math.max(0, moves[event.key] ?? index), visibleRows.value.length - 1);
    focused.value = next;
    rowElements.value[next]?.focus();
    return;
  }
  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : visibleRows.value.length - 1;
    focused.value = next;
    rowElements.value[next]?.focus();
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    emit('activate', row);
  }
}
</script>

<template>
  <div class="mgr-table" :class="{ 'mgr-table--compact': density === 'compact' }">
    <div class="mgr-table__scroll">
      <table class="mgr-table__grid">
        <caption v-if="label" class="mgr-visually-hidden">{{ label }}</caption>
        <thead :class="{ 'mgr-table__head--sticky': stickyHeader }">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              class="mgr-table__th"
              :class="{ 'mgr-table__cell--end': column.align === 'end' || column.numeric }"
              :style="column.width ? { width: column.width } : undefined"
              :aria-sort="ariaSort(column)"
            >
              <button v-if="column.sortable" class="mgr-table__sort" type="button" @click="toggleSort(column)">
                {{ column.label }}
                <svg class="mgr-table__arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                  <path
                    v-if="sort?.key !== column.key"
                    d="M6 2.5 9 7H3z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linejoin="round"
                  />
                  <path
                    v-else-if="sort.direction === 'asc'"
                    d="M6 2.5 9 7H3z"
                    fill="currentColor"
                  />
                  <path v-else d="M6 9.5 3 5h6z" fill="currentColor" />
                </svg>
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
          </tr>
        </thead>

        <tbody v-if="emptyVariant === null">
          <tr
            v-for="(row, index) in visibleRows"
            :key="keyOf(row, index)"
            :ref="(element) => setRowElement(element as Element | null, index)"
            class="mgr-table__row"
            :tabindex="focused === index ? 0 : -1"
            @focus="focused = index"
            @keydown="onRowKeydown($event, index, row)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="mgr-table__td"
              :class="{
                'mgr-table__cell--end': column.align === 'end' || column.numeric,
                'mgr-table__cell--numeric': column.numeric,
              }"
            >
              <slot :name="`cell-${column.key}`" :row="row" :column="column" :value="row[column.key]">
                {{ valueOf(row, column) }}
              </slot>
            </td>
          </tr>
        </tbody>

        <tbody v-else>
          <tr>
            <td :colspan="columns.length" class="mgr-table__state">
              <MgrState :variant="emptyVariant" dense @action="emit('state-action')" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <MgrPagination
      v-if="showFooter"
      :page="page"
      :page-size="pageSize"
      :total="totalRows"
      :label="label ? `Pagination for ${label}` : 'Pagination'"
      @update:page="emit('update:page', $event)"
      @update:page-size="emit('update:pageSize', $event)"
    />
  </div>
</template>

<style scoped>
.mgr-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
  font-family: var(--mgr-font-family-sans);
  overflow: hidden;
}

.mgr-table__scroll {
  overflow-x: auto;
}

.mgr-table__grid {
  width: 100%;
  /* A floor on the grid keeps columns from being crushed to two lines each on a
     phone; the wrapper scrolls instead, which is what a table is for. */
  min-width: 30rem;
  border-collapse: collapse;
  font-size: var(--mgr-font-size-md);
}

.mgr-table__head--sticky {
  position: sticky;
  top: 0;
  z-index: var(--mgr-z-sticky);
}

.mgr-table__th {
  box-sizing: border-box;
  height: var(--mgr-size-row);
  padding: 0 var(--mgr-space-12);
  text-align: start;
  vertical-align: middle;
  white-space: nowrap;
  font-size: var(--mgr-font-size-sm);
  font-weight: var(--mgr-font-weight-semibold);
  color: var(--mgr-color-text-secondary);
  background-color: var(--mgr-color-surface-sunken);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-strong);
}

.mgr-table__sort {
  display: inline-flex;
  align-items: center;
  gap: var(--mgr-space-4);
  padding: 0;
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.mgr-table__sort:hover {
  color: var(--mgr-color-text-primary);
}

.mgr-table__sort:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-table__arrow {
  width: var(--mgr-size-icon-sm);
  height: var(--mgr-size-icon-sm);
  color: var(--mgr-color-text-secondary);
}

.mgr-table__row {
  outline-offset: calc(var(--mgr-size-focus-ring) * -1);
  transition: background-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-table__row:hover {
  background-color: var(--mgr-color-surface-hover);
}

.mgr-table__row:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
}

.mgr-table__td {
  box-sizing: border-box;
  height: var(--mgr-size-row);
  padding: 0 var(--mgr-space-12);
  vertical-align: middle;
  /* Rows keep one height so the eye can scan a column of numbers. A cell that
     really has to wrap brings its own class through a slot; the grid scrolls
     horizontally instead of crushing the columns. */
  white-space: nowrap;
  color: var(--mgr-color-text-primary);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-table__row:last-child .mgr-table__td {
  border-bottom: 0;
}

.mgr-table__cell--numeric {
  font-variant-numeric: tabular-nums;
}

.mgr-table__cell--end {
  text-align: end;
}

.mgr-table__state {
  padding: 0;
}

.mgr-table--compact .mgr-table__th,
.mgr-table--compact .mgr-table__td {
  height: var(--mgr-size-row-compact);
}
</style>
