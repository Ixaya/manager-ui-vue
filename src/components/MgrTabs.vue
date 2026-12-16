<script setup lang="ts">
import { nextTick, ref, useId } from 'vue';
import type { TabItem } from '../types';

defineOptions({ name: 'MgrTabs' });

const props = withDefaults(
  defineProps<{
    tabs: TabItem[];
    /** Names the set of tabs: "Invoice sections", "Settings". */
    label?: string;
  }>(),
  { label: '' },
);

const model = defineModel<string>({ required: true });
const emit = defineEmits<{ change: [id: string] }>();

const generated = useId();
const buttons = ref<HTMLButtonElement[]>([]);



function select(tab: TabItem, index: number, moveFocus = true) {
  if (tab.disabled) return;
  model.value = tab.id;
  emit('change', tab.id);
  if (moveFocus) nextTick(() => buttons.value[index]?.focus());
}

/** Automatic activation, as the ARIA practices recommend for cheap panels. */
function onKeydown(event: KeyboardEvent) {
  const enabled = props.tabs.map((tab, index) => ({ tab, index })).filter((entry) => !entry.tab.disabled);
  if (enabled.length === 0) return;
  const position = Math.max(0, enabled.findIndex((entry) => entry.tab.id === model.value));

  const moves: Record<string, number> = {
    ArrowRight: (position + 1) % enabled.length,
    ArrowLeft: (position - 1 + enabled.length) % enabled.length,
    Home: 0,
    End: enabled.length - 1,
  };
  if (!(event.key in moves)) return;
  event.preventDefault();
  const target = enabled[moves[event.key] ?? 0];
  if (target) select(target.tab, target.index);
}
</script>

<template>
  <div class="mgr-tabs">
    <div class="mgr-tabs__list" role="tablist" :aria-label="label || undefined" @keydown="onKeydown">
      <button
        v-for="(tab, index) in tabs"
        :id="`${generated}-tab-${tab.id}`"
        :key="tab.id"
        :ref="(element) => (buttons[index] = element as HTMLButtonElement)"
        class="mgr-tabs__tab"
        :class="{ 'mgr-tabs__tab--current': tab.id === model }"
        type="button"
        role="tab"
        :aria-selected="tab.id === model"
        :aria-controls="`${generated}-panel-${tab.id}`"
        :tabindex="tab.id === model ? 0 : -1"
        :disabled="tab.disabled"
        @click="select(tab, index, false)"
      >
        {{ tab.label }}
        <span v-if="tab.badge !== undefined" class="mgr-tabs__badge">{{ tab.badge }}</span>
      </button>
    </div>

    <div
      :id="`${generated}-panel-${model}`"
      class="mgr-tabs__panel"
      role="tabpanel"
      :aria-labelledby="`${generated}-tab-${model}`"
      tabindex="0"
    >
      <slot :active="model" />
    </div>
  </div>
</template>

<style scoped>
.mgr-tabs {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
}

.mgr-tabs__list {
  display: flex;
  gap: var(--mgr-space-16);
  overflow-x: auto;
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-tabs__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--mgr-space-6);
  padding: var(--mgr-space-8) 0;
  margin-bottom: calc(var(--mgr-size-focus-ring) * -1);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-medium);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-secondary);
  white-space: nowrap;
  background: none;
  border: 0;
  border-bottom: var(--mgr-size-focus-ring) solid transparent;
  cursor: pointer;
  transition:
    color var(--mgr-duration-fast) var(--mgr-easing-standard),
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-tabs__tab:hover:not(:disabled) {
  color: var(--mgr-color-text-primary);
}

.mgr-tabs__tab--current {
  color: var(--mgr-color-text-primary);
  border-bottom-color: var(--mgr-color-accent-base);
}

.mgr-tabs__tab:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-tabs__tab:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-tabs__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--mgr-size-badge);
  height: var(--mgr-size-badge);
  padding: 0 var(--mgr-space-4);
  font-size: var(--mgr-font-size-xs);
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-secondary);
  background-color: var(--mgr-color-surface-sunken);
  border-radius: var(--mgr-radius-pill);
}

.mgr-tabs__panel {
  padding-top: var(--mgr-space-16);
}

.mgr-tabs__panel:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}
</style>
