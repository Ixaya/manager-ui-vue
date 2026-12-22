<script setup lang="ts">
import { computed } from 'vue';
import type { BadgeTone, ModuleManifest } from '../types';
import MgrBadge from './MgrBadge.vue';
import MgrButton from './MgrButton.vue';
import MgrModuleChip from './MgrModuleChip.vue';

defineOptions({ name: 'MgrModuleCard' });

/**
 * The card for one module in the admin's module list.
 *
 * It shows what the registry says, not what the manifest claims: `state` comes
 * from the registry (`enabled`, `disabled`, `invalid`, `unchecked`), and an
 * `invalid` module says why in `stateDetail`. A first-party module declares no
 * version — it inherits the framework's — so the card omits the field instead of
 * printing an empty line.
 *
 * The chip sits to the left of the title, on the same line: the module's sign and
 * its name are read together, and a list of cards keeps one row height whether a
 * module ships an icon or only a name.
 */
const props = withDefaults(
  defineProps<{
    module: ModuleManifest;
    /** Whether this person may change the module state. */
    canManage?: boolean;
    /** Shown while the toggle is in flight. */
    busy?: boolean;
    /**
     * The module's icon as SVG text, once the host has read `catalog.icon.path`.
     * Absent means the chip shows the initials: the box does not change.
     */
    icon?: string | null;
  }>(),
  { canManage: false, busy: false, icon: null },
);

const emit = defineEmits<{ toggle: [name: string, next: boolean]; open: [name: string] }>();

const TONES: Record<string, BadgeTone> = {
  enabled: 'success',
  disabled: 'neutral',
  invalid: 'danger',
  unchecked: 'warning',
};

const tone = computed(() => TONES[props.module.state] ?? 'neutral');
const ports = computed(() => Object.entries(props.module.provides ?? {}));
const isOn = computed(() => props.module.state === 'enabled');
const categories = computed(() => props.module.catalog?.categories ?? null);
</script>

<template>
  <article class="mgr-module" :class="`mgr-module--${module.state}`">
    <header class="mgr-module__head">
      <div class="mgr-module__id">
        <MgrModuleChip :name="module.name" :icon="icon" :category="categories" />
        <div class="mgr-module__names">
          <h3 class="mgr-module__title">{{ module.title }}</h3>
          <p class="mgr-module__key">
            <code>{{ module.name }}</code>
            <span class="mgr-module__sep" aria-hidden="true">·</span>
            <span>contract {{ module.contract }}</span>
            <template v-if="module.version">
              <span class="mgr-module__sep" aria-hidden="true">·</span>
              <span>{{ module.version }}</span>
            </template>
            <span class="mgr-module__sep" aria-hidden="true">·</span>
            <span>{{ module.license }}</span>
          </p>
        </div>
      </div>
      <MgrBadge :tone="tone" dot>{{ module.state }}</MgrBadge>
    </header>

    <p class="mgr-module__description">{{ module.description }}</p>

    <p v-if="module.state === 'invalid' && module.stateDetail" class="mgr-module__problem">
      {{ module.stateDetail }}
    </p>

    <dl v-if="ports.length > 0" class="mgr-module__ports">
      <template v-for="[port, connections] in ports" :key="port">
        <dt class="mgr-module__port">{{ port }}</dt>
        <dd class="mgr-module__connections">{{ connections.join(', ') }}</dd>
      </template>
    </dl>

    <footer class="mgr-module__foot">
      <p v-if="module.permission" class="mgr-module__permission">
        Needs <code>{{ module.permission }}</code>
      </p>
      <p v-else class="mgr-module__permission">No extra permission</p>

      <div class="mgr-module__actions">
        <MgrButton variant="ghost" size="sm" :disabled="module.state === 'invalid'" @click="emit('open', module.name)">
          Open
        </MgrButton>
        <MgrButton
          v-if="canManage"
          :variant="isOn ? 'secondary' : 'primary'"
          size="sm"
          :loading="busy"
          @click="emit('toggle', module.name, !isOn)"
        >
          {{ isOn ? 'Disable' : 'Enable' }}
        </MgrButton>
        <p v-else class="mgr-module__readonly">Read only: you cannot change module state.</p>
      </div>
    </footer>
  </article>
</template>

<style scoped>
.mgr-module {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-12);
  padding: var(--mgr-space-16);
  font-family: var(--mgr-font-family-sans);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}

.mgr-module--invalid {
  border-color: var(--mgr-color-status-danger-border);
}

.mgr-module__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--mgr-space-12);
}

.mgr-module__id {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-12);
  min-width: 0;
}

.mgr-module__names {
  min-width: 0;
}

.mgr-module__title {
  margin: 0;
  font-size: var(--mgr-font-size-lg);
  font-weight: var(--mgr-font-weight-semibold);
  line-height: var(--mgr-line-height-tight);
  letter-spacing: var(--mgr-tracking-tight);
  color: var(--mgr-color-text-primary);
}

.mgr-module__key {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-4);
  margin: var(--mgr-space-4) 0 0;
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.mgr-module__key code,
.mgr-module__permission code {
  font-family: var(--mgr-font-family-mono);
  color: var(--mgr-color-text-secondary);
}

.mgr-module__sep {
  color: var(--mgr-color-text-disabled);
}

.mgr-module__description {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}

.mgr-module__problem {
  margin: 0;
  padding: var(--mgr-space-6) var(--mgr-space-8);
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-status-danger-ink);
  background-color: var(--mgr-color-status-danger-surface);
  border-radius: var(--mgr-radius-sm);
}

.mgr-module__ports {
  display: grid;
  grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
  gap: var(--mgr-space-2) var(--mgr-space-12);
  margin: 0;
  font-size: var(--mgr-font-size-sm);
}

.mgr-module__port {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-secondary);
}

.mgr-module__connections {
  margin: 0;
  color: var(--mgr-color-text-tertiary);
}

.mgr-module__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--mgr-space-8);
  padding-top: var(--mgr-space-12);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-module__permission,
.mgr-module__readonly {
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.mgr-module__actions {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-6);
  margin-left: auto;
}
</style>
