<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'MgrBadge' });

const props = withDefaults(
  defineProps<{
    tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
    /** A dot carries the tone a second time, so it survives greyscale. */
    dot?: boolean;
  }>(),
  { tone: 'neutral', dot: false },
);

const classes = computed(() => ['mgr-badge', `mgr-badge--${props.tone}`]);
</script>

<template>
  <span :class="classes">
    <span v-if="dot" class="mgr-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.mgr-badge {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--mgr-space-4);
  padding: 0 var(--mgr-space-6);
  height: var(--mgr-size-badge);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-xs);
  font-weight: var(--mgr-font-weight-medium);
  line-height: 1;
  white-space: nowrap;
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-sm);
  color: var(--mgr-color-text-secondary);
  background-color: var(--mgr-color-surface-sunken);
}

.mgr-badge__dot {
  width: var(--mgr-space-6);
  height: var(--mgr-space-6);
  border-radius: var(--mgr-radius-pill);
  background-color: currentColor;
}

.mgr-badge--success {
  color: var(--mgr-color-status-success-ink);
  background-color: var(--mgr-color-status-success-surface);
  border-color: var(--mgr-color-status-success-border);
}

.mgr-badge--warning {
  color: var(--mgr-color-status-warning-ink);
  background-color: var(--mgr-color-status-warning-surface);
  border-color: var(--mgr-color-status-warning-border);
}

.mgr-badge--danger {
  color: var(--mgr-color-status-danger-ink);
  background-color: var(--mgr-color-status-danger-surface);
  border-color: var(--mgr-color-status-danger-border);
}

.mgr-badge--info {
  color: var(--mgr-color-status-info-ink);
  background-color: var(--mgr-color-status-info-surface);
  border-color: var(--mgr-color-status-info-border);
}
</style>
