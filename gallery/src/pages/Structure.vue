<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  MgrBadge,
  MgrBreadcrumbs,
  MgrButton,
  MgrCard,
  MgrDrawer,
  MgrMenu,
  MgrModal,
  MgrPagination,
  MgrTable,
  MgrTabs,
  type SortState,
  type TableColumn,
} from '@ixaya/manager-ui-vue';
import Demo from '../components/Demo.vue';

/** Illustrative data only: no real customer appears in this gallery. */
const rows = [
  { id: 'AT-9042', name: 'Atlas Logistics', total: 12400, status: 'Paid', owner: 'Ana Ruiz' },
  { id: 'BC-1180', name: 'Beltrán & Co.', total: 8250, status: 'Pending', owner: 'Luis Prado' },
  { id: 'CS-3311', name: 'Cobalt Studio', total: 3400, status: 'Overdue', owner: 'Ana Ruiz' },
  { id: 'DF-7720', name: 'Delta Foods', total: 21900, status: 'Paid', owner: 'Marta Vega' },
  { id: 'FE-0091', name: 'Farol Energy', total: 5600, status: 'Pending', owner: 'Luis Prado' },
  { id: 'GH-6654', name: 'Golfo Health', total: 14200, status: 'Paid', owner: 'Marta Vega' },
  { id: 'HL-2298', name: 'Hilo Legal', total: 2750, status: 'Overdue', owner: 'Ana Ruiz' },
  { id: 'IT-4402', name: 'Itaca Travel', total: 9130, status: 'Pending', owner: 'Luis Prado' },
];

const columns: TableColumn[] = [
  { key: 'id', label: 'Invoice', width: '9rem' },
  { key: 'name', label: 'Customer', sortable: true },
  { key: 'owner', label: 'Owner' },
  { key: 'total', label: 'Total', numeric: true, sortable: true },
  { key: 'status', label: 'Status' },
];

const sort = ref<SortState | null>({ key: 'name', direction: 'asc' });
const page = ref(1);
const pageSize = ref(4);
const activated = ref<string | null>(null);
const state = ref<'ready' | 'loading' | 'empty' | 'error' | 'forbidden'>('ready');

const toneFor: Record<string, 'success' | 'warning' | 'danger'> = {
  Paid: 'success',
  Pending: 'warning',
  Overdue: 'danger',
};

const standalonePage = ref(3);

const tab = ref('overview');
const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'invoices', label: 'Invoices', badge: 8 },
  { id: 'notes', label: 'Notes' },
  { id: 'archive', label: 'Archive', disabled: true },
];

const modalOpen = ref(false);
const drawerOpen = ref(false);
const lastAction = ref<string | null>(null);

const breadcrumbItems = [
  { label: 'Customers', href: '#/structure/breadcrumbs' },
  { label: 'Atlas Logistics', href: '#/structure/breadcrumbs' },
  { label: 'Invoices' },
];

function onSort(next: SortState) {
  sort.value = next;
  page.value = 1;
}

const visibleState = computed(() => (state.value === 'ready' && rows.length === 0 ? 'empty' : state.value));
</script>

<template>
  <Demo id="table" detail="The table below sorts and pages locally because no total was passed; the footer says how many rows there are and where you are.">
    <MgrTable
      :columns="columns"
      :rows="rows"
      :sort="sort"
      :page="page"
      :page-size="pageSize"
      label="Invoices"
      @update:sort="onSort"
      @update:page="page = $event"
      @update:page-size="pageSize = $event"
      @activate="activated = String($event.name)"
    >
      <template #cell-status="{ value }">
        <MgrBadge :tone="toneFor[String(value)] ?? 'neutral'" dot>{{ value }}</MgrBadge>
      </template>
      <template #cell-total="{ value }">
        {{ Number(value).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}
      </template>
    </MgrTable>
    <p v-if="activated" class="hint" role="status">
      Activated row: {{ activated }}. In a real screen this is where the detail panel opens.
    </p>

    <div class="switch-row">
      <span class="switch-row__label">Same table, four states:</span>
      <MgrButton
        v-for="option in (['ready', 'loading', 'empty', 'error', 'forbidden'] as const)"
        :key="option"
        size="sm"
        :variant="state === option ? 'primary' : 'secondary'"
        @click="state = option"
      >
        {{ option }}
      </MgrButton>
    </div>
    <MgrTable :columns="columns" :rows="rows" :state="visibleState" :page-size="4" label="Invoices, state demo" />
  </Demo>

  <Demo id="card">
    <div class="grid">
      <MgrCard title="Outstanding invoices" subtitle="As of 15 December 2026">
        <template #actions>
          <MgrButton size="sm" variant="secondary">Export</MgrButton>
        </template>
        <p class="body">Three invoices are overdue. The oldest one was due 40 days ago.</p>
        <template #footer>
          <MgrButton size="sm" variant="ghost">View all</MgrButton>
        </template>
      </MgrCard>
      <MgrCard title="No shadow" subtitle="A card is a section, not a floating sheet">
        <p class="body">A hairline border and a flat surface. Elevation is kept for menus and dialogs, where something really does hover.</p>
      </MgrCard>
    </div>
  </Demo>

  <Demo id="tabs">
    <MgrTabs v-model="tab" :tabs="tabs" label="Customer sections">
      <div class="panel">
        <p class="body">
          <strong>{{ tab }}</strong>: the panel keeps its own scroll and the tab list moves with the arrow keys.
        </p>
        <p class="body">Only the active tab is in the tab order; the others are one arrow press away.</p>
      </div>
    </MgrTabs>
  </Demo>

  <Demo id="pagination">
    <MgrPagination v-model:page="standalonePage" :page-size="25" :total="428" noun="invoices" />
    <p class="hint">Page {{ standalonePage }} of 18 — the range in the footer is announced by a live region.</p>
  </Demo>

  <Demo id="menu">
    <div class="row">
      <MgrMenu
        label="Actions"
        :items="[
          { id: 'edit', label: 'Edit customer' },
          { id: 'duplicate', label: 'Duplicate' },
          { id: 'send', label: 'Resend invoice', separatorBefore: true },
          { id: 'delete', label: 'Delete customer', danger: true, separatorBefore: true },
        ]"
        @select="lastAction = $event"
      />
      <p v-if="lastAction" class="hint" role="status">Selected: {{ lastAction }}</p>
    </div>
  </Demo>

  <Demo id="breadcrumbs">
    <MgrBreadcrumbs :items="breadcrumbItems" />
    <p class="hint">
      The last crumb is the current page and carries <code>aria-current</code>; the others are links. Nothing is hidden
      behind an ellipsis, so the trail never loses a step.
    </p>
  </Demo>

  <Demo id="modal">
    <div class="row">
      <MgrButton @click="modalOpen = true">Delete customer</MgrButton>
      <p class="hint">Focus moves to the dialog, Tab stays inside, Escape closes, focus comes back.</p>
    </div>

    <MgrModal v-model="modalOpen" title="Delete Atlas Logistics?" description="This cannot be undone." size="sm">
      <p class="body">The customer's eight invoices stay in the ledger but stop appearing in the customer list.</p>
      <template #footer>
        <MgrButton variant="ghost" size="sm" @click="modalOpen = false">Cancel</MgrButton>
        <MgrButton variant="danger" size="sm" @click="modalOpen = false">Delete customer</MgrButton>
      </template>
    </MgrModal>
  </Demo>

  <Demo id="drawer">
    <div class="row">
      <MgrButton variant="secondary" @click="drawerOpen = true">Open filters</MgrButton>
      <p class="hint">The same promises as the modal, for work that needs room.</p>
    </div>

    <MgrDrawer v-model="drawerOpen" title="Filters" description="Applied to the invoice list" @click.self="drawerOpen = false">
      <p class="body">Status, owner, date range — whatever the module needs, with the panel scrolling instead of the page.</p>
      <template #footer>
        <MgrButton variant="ghost" size="sm" @click="drawerOpen = false">Clear</MgrButton>
        <MgrButton size="sm" @click="drawerOpen = false">Apply filters</MgrButton>
      </template>
    </MgrDrawer>
  </Demo>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--mgr-space-16);
}

.body {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}

.hint {
  margin: 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}

.hint code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-12);
}

.switch-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-6);
  margin-top: var(--mgr-space-8);
}

.switch-row__label {
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-secondary);
  margin-right: var(--mgr-space-4);
}

.panel {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-16);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}
</style>
