<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue';
import { useField } from '../composables/useField';

defineOptions({ name: 'MgrSelect', inheritAttrs: false });

/**
 * A native <select>, styled — not a hand-built listbox.
 *
 * Why: the browser gives us keyboard support, type-ahead, the platform picker on
 * a phone and screen-reader behaviour that no custom widget matches, for free.
 * A custom select would be a combobox, and we already ship one (MgrCombobox) for
 * when the list has to be filtered or drawn with more than one line per option.
 */
const props = withDefaults(
  defineProps<{
    id?: string;
    name?: string;
    size?: 'sm' | 'md' | 'lg';
    /** Shown as a disabled first option while no value is chosen. */
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
  }>(),
  { size: 'md', disabled: false, invalid: false, required: false },
);

const model = defineModel<string | number | null>();
const attrs = useAttrs();
const generated = useId();
const field = useField(`${generated}-select`);

const selectId = computed(() => props.id ?? field.id.value);
const isInvalid = computed(() => props.invalid || field.invalid.value);
const isRequired = computed(() => props.required || field.required.value);

const selectAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs as Record<string, unknown>;
  return rest;
});
</script>

<template>
  <div class="mgr-select" :class="[`mgr-select--${size}`, { 'mgr-select--disabled': disabled }]">
    <select
      :id="selectId"
      v-model="model"
      v-bind="selectAttrs"
      class="mgr-select__native"
      :name="name"
      :disabled="disabled"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="field.describedBy.value"
      :aria-required="isRequired || undefined"
    >
      <option v-if="placeholder" :value="null" disabled>{{ placeholder }}</option>
      <slot />
    </select>
    <svg class="mgr-select__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </svg>
  </div>
</template>

<style scoped>
.mgr-select {
  position: relative;
  display: block;
  width: 100%;
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-md);
  transition:
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-select:hover:not(.mgr-select--disabled) {
  border-color: var(--mgr-color-accent-base);
}

.mgr-select:has(.mgr-select__native:focus-visible) {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-select:has([aria-invalid='true']) {
  border-color: var(--mgr-color-status-danger-ink);
  border-width: var(--mgr-size-focus-ring);
}

.mgr-select--disabled {
  background-color: var(--mgr-color-surface-sunken);
  border-color: var(--mgr-color-border-subtle);
}

.mgr-select__native {
  box-sizing: border-box;
  width: 100%;
  min-height: var(--mgr-size-control-md);
  padding: 0 var(--mgr-space-32) 0 var(--mgr-space-8);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-snug);
  color: inherit;
  background: none;
  border: 0;
  border-radius: inherit;
  outline: none;
  appearance: none;
  cursor: pointer;
}

.mgr-select--sm .mgr-select__native {
  min-height: var(--mgr-size-control-sm);
  font-size: var(--mgr-font-size-sm);
}

.mgr-select--lg .mgr-select__native {
  min-height: var(--mgr-size-control-lg);
  font-size: var(--mgr-font-size-lg);
}

.mgr-select__native:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-select__chevron {
  position: absolute;
  top: 50%;
  right: var(--mgr-space-8);
  width: var(--mgr-size-icon-md);
  height: var(--mgr-size-icon-md);
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--mgr-color-text-secondary);
}
</style>
