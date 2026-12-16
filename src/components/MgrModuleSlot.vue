<script setup lang="ts">
import { computed } from 'vue';
import type { ModuleRegistry, ModuleSlotEntry } from '../types';

defineOptions({ name: 'MgrModuleSlot' });

/**
 * Mounts what the modules registry declares for one slot of the template.
 *
 * The template names a slot (`admin.nav.secondary`, `admin.content.top`) and
 * gets back whatever the active modules put there — the template never knows
 * which module drew it. Entries are sorted by `order` and then by label, so two
 * modules that both say `order: 10` still land in a stable, predictable place.
 *
 * An empty `nav` renders nothing: an empty navigation box is a hole that reads
 * as a failure. An empty `list` says it is empty, because in a content slot the
 * absence is the information.
 */
const props = withDefaults(
  defineProps<{
    slot: string;
    registry: ModuleRegistry;
    variant?: 'nav' | 'list' | 'inline';
    /** Names the navigation landmark. Give each slot on a page its own. */
    label?: string;
    /** What a host calls the slot in prose when it is empty. */
    emptyText?: string;
  }>(),
  { variant: 'nav', label: '', emptyText: '' },
);

const emit = defineEmits<{ select: [id: string] }>();

/** An entry that declares no order lands after the ones that do, never on top. */
const DEFAULT_ORDER = 1000;

const entries = computed<ModuleSlotEntry[]>(() => {
  const declared = props.registry?.slots?.[props.slot] ?? [];
  return [...declared].sort((left, right) => {
    const order = (left.order ?? DEFAULT_ORDER) - (right.order ?? DEFAULT_ORDER);
    return order !== 0 ? order : left.label.localeCompare(right.label);
  });
});

const element = computed(() => (props.variant === 'nav' ? 'nav' : 'div'));
</script>

<template>
  <component
    :is="element"
    v-if="entries.length > 0 || variant !== 'nav'"
    class="mgr-slot"
    :class="`mgr-slot--${variant}`"
    :aria-label="element === 'nav' ? label || slot : undefined"
  >
    <ul class="mgr-slot__list">
      <li v-for="entry in entries" :key="`${entry.module}:${entry.id}`" class="mgr-slot__item">
        <a
          v-if="entry.href && !entry.disabled"
          class="mgr-slot__link"
          :href="entry.href"
          @click="emit('select', entry.id)"
        >
          {{ entry.label }}
          <span v-if="entry.badge !== undefined" class="mgr-slot__badge">{{ entry.badge }}</span>
        </a>
        <button
          v-else-if="!entry.href"
          class="mgr-slot__link"
          type="button"
          :disabled="entry.disabled"
          @click="emit('select', entry.id)"
        >
          {{ entry.label }}
          <span v-if="entry.badge !== undefined" class="mgr-slot__badge">{{ entry.badge }}</span>
        </button>
        <span v-else class="mgr-slot__link mgr-slot__link--disabled" aria-disabled="true">
          {{ entry.label }}
        </span>
      </li>
    </ul>

    <p v-if="entries.length === 0 && emptyText" class="mgr-slot__empty">{{ emptyText }}</p>
  </component>
</template>

<style scoped>
.mgr-slot {
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
}

.mgr-slot__list {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mgr-slot--inline .mgr-slot__list {
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--mgr-space-8);
}

.mgr-slot__item {
  min-width: 0;
}

.mgr-slot__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--mgr-space-8);
  width: 100%;
  padding: var(--mgr-space-6) var(--mgr-space-8);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-snug);
  text-align: start;
  color: var(--mgr-color-text-secondary);
  text-decoration: none;
  background: none;
  border: 0;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.mgr-slot--inline .mgr-slot__link {
  width: auto;
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-slot__link:hover:not(.mgr-slot__link--disabled):not(:disabled) {
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-hover);
}

.mgr-slot__link:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-slot__link--disabled,
.mgr-slot__link:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-slot__badge {
  flex: none;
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

.mgr-slot__empty {
  margin: 0;
  padding: var(--mgr-space-6) var(--mgr-space-8);
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-tertiary);
}
</style>
