<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, nextTick, ref, watch } from 'vue';
import { MgrButton, MgrDrawer } from '@ixaya/manager-ui-vue';
import { groups } from './sections';
import FoundationsPage from './pages/Foundations.vue';
import FormsPage from './pages/Forms.vue';
import ManagerPage from './pages/Manager.vue';
import DocsPage from './pages/Docs.vue';
import StructurePage from './pages/Structure.vue';
import FeedbackPage from './pages/Feedback.vue';

const PAGES = {
  manager: {
    title: 'Manager',
    lead: 'The components that exist because Ixaya Manager exists: the modules registry, the permission gate, the REST error envelope, the list shape and the login.',
    component: ManagerPage,
  },
  foundations: { title: 'Foundations', lead: 'The tokens every component is built from: colour roles, type, space, motion. Light and dark come from the same file.', component: FoundationsPage },
  forms: { title: 'Substrate · forms', lead: 'The atoms of a form, each carrying its own label, hint and error, so a screen cannot forget the wiring.', component: FormsPage },
  structure: { title: 'Substrate · structure', lead: 'The furniture of an admin screen: tables that sort and page, dialogs that keep focus, and the trail that says where you are.', component: StructurePage },
  states: { title: 'Feedback', lead: 'A ring that says work is happening and a status that survives greyscale.', component: FeedbackPage },
  docs: { title: 'Docs', lead: 'How to install it, wire the permissions, build a list screen, and what the build refuses to ship.', component: DocsPage },
} as const;

type PageId = keyof typeof PAGES;

const theme = ref<'light' | 'dark' | 'system'>('system');
const menuOpen = ref(false);
const route = ref<{ page: PageId; section: string | null }>({ page: 'manager', section: null });

const page = computed(() => PAGES[route.value.page] ?? PAGES.manager);
const pageComponent = computed(() => page.value.component);

function parseHash(): void {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [rawPage, rawSection] = raw.split('/');
  const key = (rawPage ?? '') as PageId;
  route.value = {
    page: key in PAGES ? key : 'foundations',
    section: rawSection ? decodeURIComponent(rawSection) : null,
  };
}

function applyTheme(): void {
  const root = document.documentElement;
  if (theme.value === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme.value);
  try {
    if (theme.value === 'system') localStorage.removeItem('ixaya-theme');
    else localStorage.setItem('ixaya-theme', theme.value);
  } catch {
    // A blocked localStorage should not break the page.
  }
}

function setTheme(next: 'light' | 'dark' | 'system'): void {
  theme.value = next;
  applyTheme();
}

async function scrollToSection(): Promise<void> {
  await nextTick();
  const section = route.value.section;
  if (!section) {
    window.scrollTo({ top: 0 });
    return;
  }
  const target = document.getElementById(section);
  target?.scrollIntoView({ block: 'start' });
}

function onHashChange(): void {
  parseHash();
  scrollToSection();
}

onMounted(() => {
  try {
    const requested = new URLSearchParams(window.location.search).get('theme');
    const stored = localStorage.getItem('ixaya-theme');
    if (requested === 'light' || requested === 'dark') {
      theme.value = requested;
      applyTheme();
    } else if (stored === 'light' || stored === 'dark') theme.value = stored;
  } catch {
    // Nothing stored, or storage is blocked: the OS preference is the default.
  }
  parseHash();
  scrollToSection();
  window.addEventListener('hashchange', onHashChange);
});

onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange));

watch(menuOpen, (open) => {
  if (open) document.body.style.overflow = 'hidden';
  else document.body.style.overflow = '';
});

const navGroups = groups;
const href = (page: string, section?: string) => (section ? `#/${page}/${section}` : `#/${page}`);
const isCurrent = (page: string, section?: string) =>
  route.value.page === page && (section === undefined ? route.value.section === null : route.value.section === section);
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>

  <div class="shell">
    <aside class="rail" aria-label="Contents">
      <a class="rail__brand" href="#/foundations">
        <span class="rail__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path d="M7 7h10M7 12h6M7 17h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </span>
        <span class="rail__name">
          <span class="rail__product">Ixaya</span>
          <span class="rail__what">design language</span>
        </span>
      </a>

      <nav class="rail__nav">
        <div v-for="group in navGroups" :key="group.id" class="rail__group">
          <p class="rail__group-title">{{ group.title }}</p>
          <ul class="rail__list">
            <li v-for="item in group.items" :key="item.id">
              <a
                class="rail__link"
                :href="href(item.page, item.id)"
                :aria-current="isCurrent(item.page, item.id) ? 'true' : undefined"
              >
                {{ item.title }}
              </a>
            </li>
          </ul>
        </div>

        <div class="rail__group">
          <p class="rail__group-title">Documentation</p>
          <ul class="rail__list">
            <li>
              <a class="rail__link" href="#/docs" :aria-current="isCurrent('docs') ? 'true' : undefined">Using the package</a>
            </li>
          </ul>
        </div>
      </nav>

      <p class="rail__meta">
        MIT · <code>@ixaya/manager-ui-vue</code> 0.1.0<br />
        tokens from <code>@ixaya/manager-design-tokens</code>
      </p>
    </aside>

    <div class="main">
      <header class="topbar">
        <MgrButton
          class="topbar__menu"
          variant="secondary"
          size="sm"
          aria-label="Open contents"
          @click="menuOpen = true"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
            <path d="M2 4h12M2 8h12M2 12h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </MgrButton>

        <div class="topbar__switch" role="group" aria-label="Theme">
          <button
            v-for="option in (['light', 'dark', 'system'] as const)"
            :key="option"
            class="switch"
            type="button"
            :aria-pressed="theme === option"
            @click="setTheme(option)"
          >
            {{ option === 'system' ? 'System' : option === 'light' ? 'Light' : 'Dark' }}
          </button>
        </div>
      </header>

      <main id="main" class="content" tabindex="-1">
        <div class="page-head">
          <p class="page-head__eyebrow">Ixaya design language</p>
          <h1 class="page-head__title">{{ page.title }}</h1>
          <p class="page-head__lead">{{ page.lead }}</p>
        </div>

        <component :is="pageComponent" />

        <footer class="foot">
          <p class="foot__line">
            Ixaya design language · <code>@ixaya/manager-ui-vue</code> · MIT ·
            <a href="https://ixaya.org">ixaya.org</a>
          </p>
          <p class="foot__line">
            Colour pairs are measured in the browser from the same tokens the build checks; a pair below AA
            stops the build of <code>@ixaya/manager-design-tokens</code>.
          </p>
        </footer>
      </main>
    </div>
  </div>

  <MgrDrawer v-model="menuOpen" title="Contents" size="sm" @click.self="menuOpen = false">
    <nav aria-label="Contents (small screen)">
      <div v-for="group in navGroups" :key="group.id" class="drawer-group">
        <p class="rail__group-title">{{ group.title }}</p>
        <ul class="rail__list">
          <li v-for="item in group.items" :key="item.id">
            <a class="rail__link" :href="href(item.page, item.id)" @click="menuOpen = false">{{ item.title }}</a>
          </li>
        </ul>
      </div>
    </nav>
  </MgrDrawer>
</template>

<style scoped>
.skip {
  position: absolute;
  left: var(--mgr-space-8);
  top: calc(var(--mgr-space-40) * -1);
  z-index: var(--mgr-z-toast);
  padding: var(--mgr-space-8) var(--mgr-space-12);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-on-accent);
  background-color: var(--mgr-color-accent-base);
  border-radius: var(--mgr-radius-md);
  text-decoration: none;
}

.skip:focus {
  top: var(--mgr-space-8);
}

.shell {
  display: grid;
  grid-template-columns: var(--mgr-size-sidebar) minmax(0, 1fr);
  min-height: 100vh;
}

.rail {
  position: sticky;
  top: 0;
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-24);
  height: 100vh;
  padding: var(--mgr-space-20) var(--mgr-space-16);
  overflow-y: auto;
  background-color: var(--mgr-color-surface-sunken);
  border-right: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.rail__brand {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-8);
  text-decoration: none;
  color: var(--mgr-color-text-primary);
}

.rail__mark {
  display: inline-flex;
  width: var(--mgr-size-icon-lg);
  height: var(--mgr-size-icon-lg);
  color: var(--mgr-color-accent-base);
}

.rail__name {
  display: flex;
  flex-direction: column;
}

.rail__product {
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-semibold);
  letter-spacing: var(--mgr-tracking-tight);
}

.rail__what {
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.rail__nav {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-20);
}

.rail__group-title {
  margin: 0 0 var(--mgr-space-4);
  font-size: var(--mgr-font-size-xs);
  font-weight: var(--mgr-font-weight-semibold);
  letter-spacing: var(--mgr-tracking-wide);
  color: var(--mgr-color-text-tertiary);
  text-transform: uppercase;
}

.rail__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-1);
}

.rail__link {
  display: block;
  padding: var(--mgr-space-4) var(--mgr-space-8);
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-secondary);
  text-decoration: none;
  border-radius: var(--mgr-radius-sm);
  border-left: var(--mgr-size-focus-ring) solid transparent;
}

.rail__link:hover {
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-hover);
}

.rail__link[aria-current='true'] {
  color: var(--mgr-color-accent-on-subtle);
  background-color: var(--mgr-color-accent-subtle);
  border-left-color: var(--mgr-color-accent-base);
  font-weight: var(--mgr-font-weight-medium);
}

.rail__link:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.rail__meta {
  margin: auto 0 0;
  font-size: var(--mgr-font-size-xs);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}

.rail__meta code {
  font-family: var(--mgr-font-family-mono);
}

.main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: var(--mgr-z-sticky);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--mgr-space-12);
  padding: var(--mgr-space-8) var(--mgr-space-24);
  background-color: var(--mgr-color-surface-base);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.topbar__menu {
  display: none;
}

.topbar__switch {
  display: inline-flex;
  gap: var(--mgr-space-1);
  padding: var(--mgr-space-2);
  background-color: var(--mgr-color-surface-sunken);
  border-radius: var(--mgr-radius-md);
  margin-left: auto;
}

.switch {
  padding: var(--mgr-space-4) var(--mgr-space-8);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-xs);
  font-weight: var(--mgr-font-weight-medium);
  color: var(--mgr-color-text-secondary);
  background: none;
  border: 0;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.switch[aria-pressed='true'] {
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-raised);
  box-shadow: var(--mgr-shadow-xs);
}

.switch:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.content {
  flex: 1 1 auto;
  width: 100%;
  max-width: calc(var(--mgr-size-measure) * 1.9);
  padding: var(--mgr-space-32) var(--mgr-space-24) var(--mgr-space-64);
}

.content:focus {
  outline: none;
}

.page-head {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-6);
  padding-bottom: var(--mgr-space-24);
}

.page-head__eyebrow {
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  font-weight: var(--mgr-font-weight-semibold);
  letter-spacing: var(--mgr-tracking-wide);
  text-transform: uppercase;
  color: var(--mgr-color-text-tertiary);
}

.page-head__title {
  margin: 0;
  font-size: var(--mgr-font-size-3xl);
  font-weight: var(--mgr-font-weight-semibold);
  line-height: var(--mgr-line-height-tight);
  letter-spacing: var(--mgr-tracking-tight);
}

.page-head__lead {
  margin: 0;
  max-width: calc(var(--mgr-size-measure) * 0.8);
  font-size: var(--mgr-font-size-lg);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}

.foot {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-4);
  margin-top: var(--mgr-space-40);
  padding-top: var(--mgr-space-16);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.foot__line {
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}

.foot__line code,
.rail__meta code {
  font-family: var(--mgr-font-family-mono);
}

.drawer-group + .drawer-group {
  margin-top: var(--mgr-space-16);
}

@media (max-width: 1023px) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .rail {
    display: none;
  }

  .topbar__menu {
    display: inline-flex;
  }

  .content {
    padding: var(--mgr-space-24) var(--mgr-space-16) var(--mgr-space-48);
  }

  .page-head__title {
    font-size: var(--mgr-font-size-2xl);
  }
}
</style>
