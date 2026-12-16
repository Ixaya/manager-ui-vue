<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue';
import { useField } from '../composables/useField';

defineOptions({ name: 'MgrInput', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number' | 'date' | 'time';
    size?: 'sm' | 'md' | 'lg';
    id?: string;
    name?: string;
    placeholder?: string;
    autocomplete?: string;
    disabled?: boolean;
    readonly?: boolean;
    invalid?: boolean;
    /** Right-aligned tabular digits: prices, counts, quantities. */
    numeric?: boolean;
    /** Short text inside the box, before the value (a currency sign, an @…). */
    prefix?: string;
    suffix?: string;
  }>(),
  { type: 'text', size: 'md', disabled: false, readonly: false, invalid: false, numeric: false },
);

const model = defineModel<string | number | null>();
const attrs = useAttrs();
const generated = useId();
const field = useField(`${generated}-input`);

const inputId = computed(() => props.id ?? field.id.value);
const isInvalid = computed(() => props.invalid || field.invalid.value);

/** `class` and `style` describe the box; everything else belongs to the input. */
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs as Record<string, unknown>;
  return rest;
});
</script>

<template>
  <div
    class="mgr-input"
    :class="[
      `mgr-input--${size}`,
      {
        'mgr-input--invalid': isInvalid,
        'mgr-input--disabled': disabled,
        'mgr-input--numeric': numeric,
      },
    ]"
  >
    <span v-if="prefix || $slots.prefix" class="mgr-input__affix" aria-hidden="true">
      <slot name="prefix">{{ prefix }}</slot>
    </span>
    <input
      :id="inputId"
      v-model="model"
      v-bind="inputAttrs"
      class="mgr-input__native"
      :type="type"
      :name="name"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="field.describedBy.value"
      :aria-required="field.required.value || undefined"
    />
    <span v-if="suffix || $slots.suffix" class="mgr-input__affix" aria-hidden="true">
      <slot name="suffix">{{ suffix }}</slot>
    </span>
  </div>
</template>

<style scoped>
.mgr-input {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--mgr-space-6);
  width: 100%;
  min-height: var(--mgr-size-control-md);
  padding: 0 var(--mgr-space-8);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-md);
  transition:
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-input:hover:not(.mgr-input--disabled) {
  border-color: var(--mgr-color-accent-base);
}

/* The ring is drawn on the box, not on the inner input, so a prefix or suffix
   sits inside the same visible affordance the keyboard user is following. */
.mgr-input:has(.mgr-input__native:focus-visible) {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-input--invalid {
  border-color: var(--mgr-color-status-danger-ink);
  border-width: var(--mgr-size-focus-ring);
  padding-left: calc(var(--mgr-space-8) - var(--mgr-size-border));
  padding-right: calc(var(--mgr-space-8) - var(--mgr-size-border));
}

.mgr-input--disabled {
  background-color: var(--mgr-color-surface-sunken);
  border-color: var(--mgr-color-border-subtle);
}

.mgr-input--sm {
  min-height: var(--mgr-size-control-sm);
  padding: 0 var(--mgr-space-6);
}

.mgr-input--lg {
  min-height: var(--mgr-size-control-lg);
  padding: 0 var(--mgr-space-12);
}

.mgr-input--numeric {
  justify-content: flex-end;
}

.mgr-input--numeric .mgr-input__native {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.mgr-input__native {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-primary);
  background: none;
  border: 0;
  outline: none;
}

.mgr-input--sm .mgr-input__native {
  font-size: var(--mgr-font-size-sm);
}

.mgr-input--lg .mgr-input__native {
  font-size: var(--mgr-font-size-lg);
}

.mgr-input__native::placeholder {
  color: var(--mgr-color-text-tertiary);
  opacity: 1;
}

.mgr-input__native:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-input__affix {
  flex: none;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-tertiary);
}
</style>
