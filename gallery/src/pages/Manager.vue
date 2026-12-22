<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  MgrBadge,
  MgrButton,
  MgrCard,
  MgrDataTable,
  MgrLoginForm,
  MgrModuleCard,
  MgrModuleChip,
  MgrModuleSlot,
  MgrPermissionGate,
  MgrSessionList,
  MgrState,
  MgrTabs,
  providePermissions,
  type ManagerListResponse,
  type ManagerSession,
  type ModuleManifest,
  type ModuleRegistry,
  type RestError,
  type SortState,
  type TableColumn,
} from '@ixaya/manager-ui-vue';
import Demo from '../components/Demo.vue';

/** Illustrative data only: no real account, module or customer appears here. */

/**
 * The icons as the registry hands them over: SVG text, not a URL. Five of the ten
 * delivered in `t_e32704a6`, one per category.
 */
const ICONS: Record<string, string> = {
  wiki: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <g transform="translate(0 -4)">
    <path d="M128 76C112 60 88 56 60 60v128c28-4 52 0 68 16 16-16 40-20 68-16V60c-28-4-52 0-68 16Z"/>
    <path d="M128 76v128"/>
  </g>
</svg>`,
  passkeys: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="84" cy="124" r="32"/>
  <path d="M116 124h88"/>
  <path d="M172 124v40"/>
</svg>`,
  audit: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <rect x="56" y="40" width="144" height="176" rx="20"/>
  <path d="M88 88h80"/>
  <path d="M88 160l28 28 60-60"/>
</svg>`,
  settings: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <path d="M48 96h20"/>
  <circle cx="96" cy="96" r="24"/>
  <path d="M128 96h80"/>
  <path d="M48 160h88"/>
  <circle cx="168" cy="160" r="24"/>
  <path d="M200 160h8"/>
</svg>`,
  demo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <path d="M92 52h72"/>
  <path d="M100 52v44l-32 88q-4 20 16 20h88q20 0 16-20l-32-88V52"/>
  <path d="M80 156h96"/>
</svg>`,
};

/** The three sizes of the chip, with the module each one stands for. */
const CHIP_SIZES = [
  { size: 'md' as const, name: 'wiki', label: '64 · catálogo', category: 'content' },
  { size: 'lg' as const, name: 'passkeys', label: '96 · ficha', category: 'identity' },
  { size: 'bare' as const, name: 'audit', label: '32 · fila densa', category: 'security' },
];

/** The five categories, one module each, with the icon the registry delivered. */
const CATEGORY_CHIPS = [
  { name: 'wiki', category: 'content' },
  { name: 'passkeys', category: 'identity' },
  { name: 'audit', category: 'security' },
  { name: 'settings', category: 'operations' },
  { name: 'demo', category: 'platform' },
] as const;

/** One catalog row, twice: the only difference is whether the icon arrived. */
const CATALOG_ROW: ModuleManifest = {
  name: 'wiki',
  contract: 1,
  title: 'Wiki',
  description: 'Hierarchical Markdown pages with append-only revisions.',
  license: 'MIT',
  provides: { storage: ['filesystem'], search: ['sql'] },
  state: 'enabled',
  permission: 'wiki.view',
  catalog: { icon: { path: 'assets/icon.svg', bytes: 340 }, categories: ['content'] },
};


// --- the RBAC the whole page reads -------------------------------------------------
const GRANTS: Record<string, string[]> = {
  admin: ['users.view', 'users.edit', 'modules.manage', 'sessions.revoke'],
  support: ['users.view'],
  billing: ['invoices.view'],
};
const role = ref<'admin' | 'support' | 'billing'>('admin');
providePermissions({ can: (permission) => (GRANTS[role.value] ?? []).includes(permission) });

// --- the modules registry ---------------------------------------------------------
const registry: ModuleRegistry = {
  slots: {
    'admin.nav.secondary': [
      { id: 'kyc-cases', module: 'kyc', label: 'Verification cases', href: '#/manager/module-screen', order: 10, badge: 4 },
      { id: 'kyc-connectors', module: 'kyc', label: 'Connectors', href: '#/manager/module-screen', order: 20 },
      { id: 'billing-invoices', module: 'billing', label: 'Invoices', href: '#/manager/module-screen', order: 15 },
      { id: 'billing-dunning', module: 'billing', label: 'Dunning', href: '#/manager/module-screen', order: 30 },
      { id: 'sessions', module: 'sessions', label: 'Open sessions', href: '#/manager/session-list', order: 40 },
    ],
    'admin.content.top': [
      { id: 'kyc-banner', module: 'kyc', label: 'Connector «compatible_api» is degraded', moduleTag: 'kyc' } as never,
    ],
  },
};

const slotSelected = ref<string | null>(null);

// --- the users list ----------------------------------------------------------------
const USERS = [
  { id: 'u-1', name: 'Ana Ruiz', email: 'ana@example.com', role: 'Admin', status: 'Active' },
  { id: 'u-2', name: 'Luis Prado', email: 'luis@example.com', role: 'Support', status: 'Active' },
  { id: 'u-3', name: 'Marta Vega', email: 'marta@example.com', role: 'Billing', status: 'Active' },
  { id: 'u-4', name: 'Iván Sotelo', email: 'ivan@example.com', role: 'Support', status: 'Invited' },
  { id: 'u-5', name: 'Nora Cano', email: 'nora@example.com', role: 'Billing', status: 'Suspended' },
  { id: 'u-6', name: 'Pablo Ferrer', email: 'pablo@example.com', role: 'Support', status: 'Active' },
];
const COLUMNS: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
];

const search = ref('');
const page = ref(1);
const pageSize = ref(4);
const sort = ref<SortState | null>({ key: 'name', direction: 'asc' });
const listState = ref<'ready' | 'loading' | 'error' | 'forbidden'>('ready');
const activated = ref<string | null>(null);

const matched = computed(() => {
  const needle = search.value.trim().toLowerCase();
  if (!needle) return USERS;
  return USERS.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(needle));
});

const result = computed<ManagerListResponse>(() => {
  const sorted = [...matched.value];
  if (sort.value) {
    const { key, direction } = sort.value;
    sorted.sort((a, b) => String(a[key as 'name']).localeCompare(String(b[key as 'name'])) * (direction === 'asc' ? 1 : -1));
  }
  const start = (page.value - 1) * pageSize.value;
  return {
    data: sorted.slice(start, start + pageSize.value),
    total: USERS.length,
    filtered: matched.value.length,
  };
});

const toneFor: Record<string, 'success' | 'warning' | 'danger'> = { Active: 'success', Invited: 'warning', Suspended: 'danger' };

// --- states -----------------------------------------------------------------------
const disclosedError: RestError = {
  status: 0,
  message: 'The report engine did not answer in time.',
  httpStatus: 504,
  error: { class: 'MGR_GatewayTimeout', file: 'system/core/Report.php', line: 212 },
};
const suppressedError: RestError = {
  status: 0,
  message: 'An unexpected error occurred.',
  httpStatus: 500,
};
const loginError: RestError = {
  status: 0,
  message: 'That email and password do not match an active account.',
  httpStatus: 401,
  error: { heading: 'Invalid credentials' },
};

// --- modules ----------------------------------------------------------------------
const modules: ModuleManifest[] = [
  {
    name: 'kyc',
    contract: 1,
    version: '0.4.0',
    manager: '^2.5',
    title: 'Identity verification',
    description: 'Vision, comparison and liveness ports with swappable connectors.',
    license: 'Apache-2.0',
    provides: { vision: ['deterministic', 'compatible_api'], matcher: ['deterministic'] },
    tables: ['kyc_'],
    state: 'enabled',
    permission: 'kyc.view',
  },
  {
    name: 'billing',
    contract: 1,
    title: 'Billing',
    description: 'Invoices, dunning and the payment webhook.',
    license: 'MIT',
    state: 'disabled',
    permission: 'invoices.view',
  },
  {
    name: 'sessions',
    contract: 1,
    version: '1.2.1',
    manager: '^2.4',
    title: 'Sessions',
    description: 'Lists open device sessions and revokes them.',
    license: 'MIT',
    state: 'invalid',
    stateDetail: 'Declares manager «^2.4» and this instalment runs 2.5.2: the constraint does not match.',
    permission: 'sessions.revoke',
  },
  {
    name: 'wiki',
    contract: 1,
    title: 'Wiki',
    description: 'Pages, revisions and visual diffs.',
    license: 'MIT',
    state: 'unchecked',
  },
];
const busyModule = ref<string | null>(null);
const moduleEvents = ref<string[]>([]);

function toggleModule(name: string, next: boolean) {
  busyModule.value = name;
  moduleEvents.value = [...moduleEvents.value, `${name} → ${next ? 'enabled' : 'disabled'}`];
  window.setTimeout(() => (busyModule.value = null), 700);
}

// --- sessions ---------------------------------------------------------------------
const sessions: ManagerSession[] = [
  {
    id: 's-1',
    device: 'MacBook Pro',
    browser: 'Safari 19',
    os: 'macOS 16',
    ip: '192.0.2.14',
    location: 'Madrid, ES',
    lastSeen: '2026-12-16T09:12:00Z',
    current: true,
  },
  {
    id: 's-2',
    device: 'iPhone 17',
    browser: 'Safari 19',
    os: 'iOS 20',
    ip: '192.0.2.88',
    location: 'Madrid, ES',
    lastSeen: '2026-12-15T21:40:00Z',
  },
  {
    id: 's-3',
    device: 'Windows desktop',
    browser: 'Chrome 148',
    os: 'Windows 11',
    ip: '198.51.100.7',
    location: 'Mexico City, MX',
    lastSeen: '2026-12-11T16:05:00Z',
  },
];
const revoking = ref<string | null>(null);
const revoked = ref<string[]>([]);
const visibleSessions = computed(() => sessions.filter((session) => !revoked.value.includes(session.id)));

function revoke(id: string) {
  revoking.value = id;
  window.setTimeout(() => {
    revoked.value = [...revoked.value, id];
    revoking.value = null;
  }, 600);
}

// --- login ------------------------------------------------------------------------
const loginLoading = ref(false);
const loginSubmitted = ref<string | null>(null);
const loginState = ref<'idle' | 'sent'>('idle');

function onLogin(payload: { email: string; password: string; remember: boolean }) {
  loginLoading.value = true;
  loginSubmitted.value = `${payload.email} · remember=${payload.remember}`;
  window.setTimeout(() => {
    loginLoading.value = false;
    loginState.value = 'sent';
  }, 700);
}

const tab = ref('screen');
</script>

<template>
  <Demo id="module-screen">
    <div class="screen">
      <aside class="screen__side">
        <p class="screen__caption">admin.nav.secondary</p>
        <MgrModuleSlot
          slot="admin.nav.secondary"
          :registry="registry"
          label="Module navigation"
          @select="slotSelected = $event"
        />
        <p v-if="slotSelected" class="screen__hint" role="status">Selected: {{ slotSelected }}</p>
      </aside>

      <div class="screen__main">
        <div class="screen__bar">
          <div>
            <p class="screen__caption">admin.content.top</p>
            <MgrModuleSlot slot="admin.content.top" :registry="registry" variant="inline" label="Module notices" />
          </div>
          <div class="screen__role" role="group" aria-label="Signed in as">
            <span class="screen__caption">Signed in as</span>
            <MgrButton
              v-for="option in (['admin', 'support', 'billing'] as const)"
              :key="option"
              size="sm"
              :variant="role === option ? 'primary' : 'secondary'"
              @click="role = option"
            >
              {{ option }}
            </MgrButton>
          </div>
        </div>

        <MgrPermissionGate require="users.view" fallback="state">
          <MgrCard title="Users" subtitle="Who can sign in to this instalment">
            <MgrDataTable
              v-model:search="search"
              :result="result"
              :columns="COLUMNS"
              :page="page"
              :page-size="pageSize"
              :sort="sort"
              :state="listState"
              label="Users"
              noun="users"
              search-placeholder="Search by name, email or role"
              @update:page="page = $event"
              @update:page-size="pageSize = $event"
              @update:sort="sort = $event"
              @activate="activated = String($event.name)"
            >
              <template #cell-status="{ value }">
                <MgrBadge :tone="toneFor[String(value)] ?? 'neutral'" dot>{{ value }}</MgrBadge>
              </template>
              <template #actions>
                <MgrButton v-if="listState === 'ready'" size="sm" variant="ghost" @click="listState = 'loading'">
                  Simulate load
                </MgrButton>
                <MgrButton v-else size="sm" variant="ghost" @click="listState = 'ready'">Back to rows</MgrButton>
              </template>
            </MgrDataTable>
            <p v-if="activated" class="screen__hint" role="status">Row activated: {{ activated }}</p>
          </MgrCard>
        </MgrPermissionGate>
      </div>
    </div>

    <p class="screen__note">
      Press <strong>support</strong> or <strong>billing</strong> above: the permission gate in the state says which
      permission is missing instead of showing an empty card, and <strong>billing</strong> never sees the user list at
      all.
    </p>
  </Demo>

  <Demo id="module-slot">
    <div class="grid-2">
      <div class="box">
        <p class="box__caption">variant="nav" — sorted by order, then label</p>
        <MgrModuleSlot slot="admin.nav.secondary" :registry="registry" label="Module navigation (demo)" />
      </div>
      <div class="box">
        <p class="box__caption">variant="inline" — a content slot</p>
        <MgrModuleSlot slot="admin.content.top" :registry="registry" variant="inline" label="Module notices (demo)" />
      </div>
      <div class="box">
        <p class="box__caption">variant="list" on an empty slot — says so</p>
        <MgrModuleSlot
          slot="admin.content.aside"
          :registry="registry"
          variant="list"
          empty-text="No module contributes an aside on this screen."
        />
      </div>
      <div class="box">
        <p class="box__caption">variant="nav" on an empty slot — renders nothing</p>
        <MgrModuleSlot slot="admin.content.aside" :registry="registry" />
        <p class="box__hint">An empty navigation box is a hole that reads as a failure.</p>
      </div>
    </div>
  </Demo>

  <Demo id="permission-gate">
    <div class="grid-2">
      <div class="box">
        <p class="box__caption">fallback="state", require="users.edit"</p>
        <MgrPermissionGate require="users.edit" fallback="state">
          <MgrButton size="sm">Edit users</MgrButton>
        </MgrPermissionGate>
      </div>
      <div class="box">
        <p class="box__caption">fallback="hide", require="modules.manage"</p>
        <MgrPermissionGate require="modules.manage">
          <MgrBadge tone="info">You can manage modules</MgrBadge>
        </MgrPermissionGate>
        <p class="box__hint">Hidden for this role: no box, no gap, no disabled button.</p>
      </div>
      <div class="box">
        <p class="box__caption">Several permissions, mode="any"</p>
        <MgrPermissionGate :require="['invoices.view', 'users.edit']" mode="any" fallback="state">
          <MgrBadge tone="success">Allowed by at least one</MgrBadge>
        </MgrPermissionGate>
      </div>
    </div>
  </Demo>

  <Demo id="state">
    <div class="grid-2">
      <div class="box"><p class="box__caption">empty</p><MgrState variant="empty" /></div>
      <div class="box"><p class="box__caption">loading</p><MgrState variant="loading" /></div>
      <div class="box"><p class="box__caption">error — disclosed 5xx</p><MgrState variant="error" :error="disclosedError" /></div>
      <div class="box"><p class="box__caption">error — suppressed 5xx</p><MgrState variant="error" :error="suppressedError" /></div>
      <div class="box"><p class="box__caption">forbidden, with the permission named</p><MgrState variant="forbidden" permission="users.edit" /></div>
      <div class="box">
        <p class="box__caption">the screen's own words</p>
        <MgrState
          variant="error"
          title="The invoice list did not load"
          description="The report engine timed out while building May. Nothing was lost."
          action-label="Load the list again"
        />
      </div>
    </div>
    <p class="screen__note">
      Both errors come from the same envelope. The first carries diagnostics and shows them once, in small type; the
      second is what production suppression sends — a sentence and nothing else — and it still reads as a sentence.
      Neither can print <code>[object Object]</code>.
    </p>
  </Demo>

  <Demo id="data-table">
    <MgrDataTable
      v-model:search="search"
      :result="result"
      :columns="COLUMNS"
      :page="page"
      :page-size="pageSize"
      :sort="sort"
      label="Users, standalone"
      noun="users"
      search-placeholder="Type to narrow the list"
      @update:page="page = $event"
      @update:page-size="pageSize = $event"
      @update:sort="sort = $event"
    />
    <p class="screen__note">
      The header says <strong>«Showing N of 6 users matching …»</strong> whenever the search narrowed the set: a list
      that silently shows 2 of 6 is a list where somebody concludes the data is missing.
    </p>
  </Demo>

  <Demo id="module-card">
    <div class="grid-2">
      <MgrModuleCard
        v-for="module in modules"
        :key="module.name"
        :module="module"
        :busy="busyModule === module.name"
        :can-manage="GRANTS[role]?.includes('modules.manage')"
        @toggle="toggleModule"
        @open="moduleEvents = [...moduleEvents, `open ${$event}`]"
      />
    </div>
    <p v-if="moduleEvents.length" class="screen__hint" role="status">Events: {{ moduleEvents.join(' · ') }}</p>
  </Demo>

  <Demo id="module-chip">
    <div class="stack">
      <div class="chips">
        <div v-for="variant in CHIP_SIZES" :key="variant.size" class="chips__cell">
          <p class="box__caption">{{ variant.label }}</p>
          <div class="chips__pair">
            <MgrModuleChip
              :name="variant.name"
              :icon="ICONS[variant.name]"
              :category="variant.category"
              :size="variant.size"
            />
            <MgrModuleChip :name="variant.name" :category="variant.category" :size="variant.size" />
          </div>
          <p class="box__hint">icono · iniciales · {{ variant.category }}</p>
        </div>
        <div class="chips__cell">
          <p class="box__caption">96 · sin categoría</p>
          <div class="chips__pair">
            <MgrModuleChip name="books" :icon="ICONS.demo" size="lg" />
            <MgrModuleChip name="books" size="lg" />
          </div>
          <p class="box__hint">slug desconocido: superficie hundida y filete</p>
        </div>
      </div>

      <p class="screen__note">
        Las cinco categorías de casa, una por chip: <code>content</code> teal, <code>identity</code> azul,
        <code>security</code> magenta, <code>operations</code> oliva y <code>platform</code> grafito. El glifo
        mide 32 en el chip de 64, 64 en el de 96 y nunca baja de 32.
      </p>

      <div class="chips">
        <MgrModuleChip
          v-for="chip in CATEGORY_CHIPS"
          :key="chip.name"
          :name="chip.name"
          :icon="ICONS[chip.name]"
          :category="chip.category"
        />
        <MgrModuleChip name="rbac" category="security" />
        <MgrModuleChip name="sessions" category="identity" />
        <MgrModuleChip name="media" category="content" />
      </div>

      <p class="box__caption">La fila del catálogo con icono y sin icono: mismo alto, misma x del título</p>
      <div class="catalog-rows">
        <div class="catalog-rows__cell" data-row="icon">
          <MgrModuleCard :module="CATALOG_ROW" :icon="ICONS.wiki" />
        </div>
        <div class="catalog-rows__cell" data-row="initials">
          <MgrModuleCard :module="CATALOG_ROW" />
        </div>
      </div>
      <p class="screen__note">
        El chip ocupa la misma caja en los dos casos, así que la fila no se mueve: un módulo de terceros sin
        <code>catalog.icon</code> se alinea con uno de casa, y el catálogo no cambia de alto al instalarlo.
      </p>
    </div>
  </Demo>

  <Demo id="session-list">
    <MgrTabs
      v-model="tab"
      :tabs="[
        { id: 'screen', label: 'Open sessions' },
        { id: 'empty', label: 'After revoking all' },
        { id: 'forbidden', label: 'Without permission' },
      ]"
      label="Session list states"
    >
      <MgrSessionList
        v-if="tab === 'screen'"
        :sessions="visibleSessions"
        :revoking="revoking"
        :can-revoke="GRANTS[role]?.includes('sessions.revoke')"
        @revoke="revoke"
      />
      <MgrSessionList v-else-if="tab === 'empty'" :sessions="[]" />
      <MgrSessionList v-else :sessions="[]" state="forbidden" :can-revoke="false" />
    </MgrTabs>
    <p class="screen__note">
      The current device is never revocable here: ending it is «Sign out», and doing it from a list of four rows is how
      somebody locks themselves out at 2 a.m.
    </p>
  </Demo>

  <Demo id="login-form">
    <div class="grid-2">
      <MgrLoginForm
        :error="loginError"
        notice="Your session expired. Sign in again to continue."
        :passkey-enabled="true"
        :sso-providers="[{ id: 'google', label: 'Google' }, { id: 'entra', label: 'Microsoft' }]"
      />
      <div class="stack">
        <MgrLoginForm
          :loading="loginLoading"
          :passkey-enabled="false"
          :sso-providers="[]"
          @submit="onLogin"
          @passkey="loginState = 'sent'"
        />
        <p v-if="loginSubmitted" class="screen__hint" role="status">
          Submitted {{ loginSubmitted }} — the form sends and forgets; it never shows a success state.
        </p>
        <p class="screen__note">
          The left form shows a real 401 envelope. The right one has no passkey and no SSO, so it renders neither: a
          disabled button for a feature nobody has is a promise the product cannot keep.
        </p>
      </div>
    </div>
  </Demo>
</template>

<style scoped>
/* Page layout only — the admin template owns this grid, not the components. */
.screen {
  display: grid;
  grid-template-columns: minmax(0, 15rem) minmax(0, 1fr);
  gap: var(--mgr-space-16);
  align-items: start;
}

.screen__side {
  padding: var(--mgr-space-12);
  background-color: var(--mgr-color-surface-sunken);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}

.screen__main {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-12);
  min-width: 0;
}

.screen__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--mgr-space-8);
}

.screen__role {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-6);
}

.screen__caption {
  margin: 0 0 var(--mgr-space-4);
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.screen__hint {
  margin: var(--mgr-space-6) 0 0;
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-secondary);
}

.screen__note {
  margin: 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}

.screen__note code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: var(--mgr-space-16);
  align-items: start;
}

.box {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-6);
  padding: var(--mgr-space-12);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}

.box__caption {
  margin: 0;
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.box__hint {
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-12);
}

/* Page layout for the chip demo: the chips in a row, and the catalog rows side by
   side so the two heights can be read off at a glance. */
.chips {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--mgr-space-16);
}

.chips__cell {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-6);
}

.chips__pair {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-8);
}

/* The two catalog rows, stacked: same column, so «same height» and «same x of the
   title» are read as absolute numbers, not as offsets. */
.catalog-rows {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-12);
}

.catalog-rows__cell {
  display: flex;
  flex-direction: column;
}

@media (max-width: 47.9rem) {
  .screen {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
