<script setup lang="ts">
import { computed, ref, useId, watchEffect } from 'vue';
import { useField } from '../composables/useField';

defineOptions({ name: 'MgrCheckbox' });

const props = withDefaults(
  defineProps<{
    id?: string;
    name?: string;
    value?: string;
    disabled?: boolean;
    invalid?: boolean;
    /** Neither checked nor unchecked: a parent whose children disagree. */
    indeterminate?: boolean;
  }>(),
  { disabled: false, invalid: false, indeterminate: false },
);

const model = defineModel<boolean>({ default: false });
const generated = useId();
const field = useField(`${generated}-checkbox`);
const input = ref<HTMLInputElement | null>(null);

const inputId = computed(() => props.id ?? field.id.value);
const isInvalid = computed(() => props.invalid || field.invalid.value);

watchEffect(() => {
  if (input.value) input.value.indeterminate = props.indeterminate;
});
</script>

<template>
  <label class="mgr-checkbox" :class="{ 'mgr-checkbox--disabled': disabled }">
    <input
      :id="inputId"
      ref="input"
      v-model="model"
      class="mgr-checkbox__input"
      type="checkbox"
      :name="name"
      :value="value"
      :disabled="disabled"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="field.describedBy.value"
    />
    <span class="mgr-checkbox__box" aria-hidden="true">
      <svg viewBox="0 0 12 12" class="mgr-checkbox__tick" focusable="false">
        <path d="M2.5 6.2 4.9 8.6 9.5 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
      </svg>
      <span class="mgr-checkbox__dash" />
    </span>
    <span class="mgr-checkbox__label"><slot /></span>
  </label>
</template>

<style scoped>
.mgr-checkbox {
  display: inline-flex;
  align-items: flex-start;
  gap: var(--mgr-space-8);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-primary);
  cursor: pointer;
}

.mgr-checkbox--disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

/* The native input stays in the accessibility tree and keeps its keyboard
   behaviour; only its painting is replaced. */
.mgr-checkbox__input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}

.mgr-checkbox__box {
  position: relative;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--mgr-space-16);
  height: var(--mgr-space-16);
  margin-top: var(--mgr-space-2);
  color: var(--mgr-color-text-on-accent);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-sm);
  transition:
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-checkbox__tick {
  width: var(--mgr-space-12);
  height: var(--mgr-space-12);
  opacity: 0;
}

.mgr-checkbox__dash {
  position: absolute;
  width: var(--mgr-space-8);
  height: var(--mgr-space-2);
  border-radius: var(--mgr-radius-pill);
  background-color: currentColor;
  opacity: 0;
}

.mgr-checkbox:hover:not(.mgr-checkbox--disabled) .mgr-checkbox__box {
  border-color: var(--mgr-color-accent-base);
}

.mgr-checkbox__input:checked + .mgr-checkbox__box,
.mgr-checkbox__input:indeterminate + .mgr-checkbox__box {
  background-color: var(--mgr-color-accent-base);
  border-color: var(--mgr-color-accent-base);
}

.mgr-checkbox__input:checked + .mgr-checkbox__box .mgr-checkbox__tick {
  opacity: 1;
}

.mgr-checkbox__input:indeterminate + .mgr-checkbox__box .mgr-checkbox__dash {
  opacity: 1;
}

.mgr-checkbox__input:indeterminate + .mgr-checkbox__box .mgr-checkbox__tick {
  opacity: 0;
}

.mgr-checkbox__input:focus-visible + .mgr-checkbox__box {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-checkbox__input[aria-invalid='true'] + .mgr-checkbox__box {
  border-color: var(--mgr-color-status-danger-ink);
}

.mgr-checkbox__input:disabled + .mgr-checkbox__box {
  background-color: var(--mgr-color-surface-sunken);
  border-color: var(--mgr-color-border-subtle);
  color: var(--mgr-color-text-disabled);
}

.mgr-checkbox__input:disabled:checked + .mgr-checkbox__box,
.mgr-checkbox__input:disabled:indeterminate + .mgr-checkbox__box {
  background-color: var(--mgr-color-text-disabled);
  border-color: var(--mgr-color-text-disabled);
  color: var(--mgr-color-surface-raised);
}

.mgr-checkbox__label {
  min-width: 0;
}
</style>
