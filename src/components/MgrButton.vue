<script setup lang="ts">
import { computed } from 'vue';
import MgrSpinner from './MgrSpinner.vue';

defineOptions({ name: 'MgrButton' });

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    /** Fills the row: for the one action that ends a form. */
    block?: boolean;
    /** Square control that holds only an icon — it must carry an aria-label. */
    iconOnly?: boolean;
    loading?: boolean;
    disabled?: boolean;
  }>(),
  { variant: 'primary', size: 'md', type: 'button', block: false, iconOnly: false, loading: false, disabled: false },
);

const classes = computed(() => [
  'mgr-button',
  `mgr-button--${props.variant}`,
  props.size !== 'md' ? `mgr-button--${props.size}` : '',
  props.block ? 'mgr-button--block' : '',
  props.iconOnly ? 'mgr-button--icon' : '',
]);
</script>

<template>
  <button
    :type="type"
    :class="classes"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
  >
    <MgrSpinner v-if="loading" size="sm" decorative class="mgr-button__spinner" />
    <slot />
  </button>
</template>

<style scoped>
.mgr-button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--mgr-space-6);
  height: var(--mgr-size-control-md);
  padding: 0 var(--mgr-space-12);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-medium);
  line-height: 1;
  white-space: nowrap;
  text-decoration: none;
  border: var(--mgr-size-border) solid transparent;
  border-radius: var(--mgr-radius-md);
  cursor: pointer;
  transition:
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-button:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-button:disabled {
  cursor: not-allowed;
}

.mgr-button--primary {
  color: var(--mgr-color-text-on-accent);
  background-color: var(--mgr-color-accent-base);
}

.mgr-button--primary:hover:not(:disabled) {
  background-color: var(--mgr-color-accent-hover);
}

.mgr-button--primary:active:not(:disabled) {
  background-color: var(--mgr-color-accent-active);
}

.mgr-button--secondary {
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-raised);
  border-color: var(--mgr-color-border-control);
}

.mgr-button--secondary:hover:not(:disabled) {
  background-color: var(--mgr-color-surface-hover);
}

.mgr-button--ghost {
  color: var(--mgr-color-text-primary);
  background-color: transparent;
}

.mgr-button--ghost:hover:not(:disabled) {
  background-color: var(--mgr-color-surface-hover);
}

.mgr-button--danger {
  color: var(--mgr-color-text-on-solid);
  background-color: var(--mgr-color-status-danger-solid);
}

.mgr-button--danger:hover:not(:disabled) {
  background-color: var(--mgr-color-status-danger-solid-hover);
}

.mgr-button--danger:active:not(:disabled) {
  background-color: var(--mgr-color-status-danger-solid-active);
}

/* Disabled buttons keep their shape: a control that collapses or vanishes makes
   the layout jump and hides what the person was trying to do. */
.mgr-button:disabled:not([aria-busy='true']) {
  color: var(--mgr-color-text-disabled);
  background-color: var(--mgr-color-surface-sunken);
  border-color: var(--mgr-color-border-subtle);
}

.mgr-button--sm {
  height: var(--mgr-size-control-sm);
  padding: 0 var(--mgr-space-8);
  font-size: var(--mgr-font-size-sm);
}

.mgr-button--lg {
  height: var(--mgr-size-control-lg);
  padding: 0 var(--mgr-space-16);
  font-size: var(--mgr-font-size-lg);
}

.mgr-button--block {
  display: flex;
  width: 100%;
}

.mgr-button--icon {
  width: var(--mgr-size-control-md);
  padding: 0;
}

.mgr-button--icon.mgr-button--sm {
  width: var(--mgr-size-control-sm);
}

.mgr-button--icon.mgr-button--lg {
  width: var(--mgr-size-control-lg);
}

.mgr-button__spinner {
  color: currentColor;
}
</style>
