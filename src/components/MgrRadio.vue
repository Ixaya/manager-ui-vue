<script setup lang="ts">
import { computed, inject, useId } from 'vue';
import { RADIO_GROUP_KEY } from '../composables/useRadioGroup';

defineOptions({ name: 'MgrRadio' });

const props = withDefaults(
  defineProps<{
    /** The value this radio puts into the group when chosen. */
    value: string | number;
    disabled?: boolean;
    id?: string;
  }>(),
  { disabled: false },
);

const group = inject(RADIO_GROUP_KEY, null);
const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-radio`);
const checked = computed(() => group?.value.value === props.value);
const name = computed(() => group?.name.value);

function onChange() {
  group?.select(props.value);
}
</script>

<template>
  <label class="mgr-radio" :class="{ 'mgr-radio--disabled': disabled || !group }">
    <input
      :id="inputId"
      class="mgr-radio__input"
      type="radio"
      :name="name"
      :value="value"
      :checked="checked"
      :disabled="disabled || !group"
      :aria-invalid="group?.invalid.value || undefined"
      :aria-describedby="group?.describedBy.value"
      @change="onChange"
    />
    <span class="mgr-radio__dot" aria-hidden="true" />
    <span class="mgr-radio__label"><slot /></span>
  </label>
</template>

<style scoped>
.mgr-radio {
  display: inline-flex;
  align-items: flex-start;
  gap: var(--mgr-space-8);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-primary);
  cursor: pointer;
}

.mgr-radio--disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-radio__input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}

.mgr-radio__dot {
  position: relative;
  flex: none;
  width: var(--mgr-space-16);
  height: var(--mgr-space-16);
  margin-top: var(--mgr-space-2);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-pill);
  transition:
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-radio__dot::after {
  content: '';
  position: absolute;
  inset: 50% 50% 50% 50%;
  border-radius: var(--mgr-radius-pill);
  background-color: var(--mgr-color-text-on-accent);
  transition:
    inset var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-radio:hover:not(.mgr-radio--disabled) .mgr-radio__dot {
  border-color: var(--mgr-color-accent-base);
}

.mgr-radio__input:checked + .mgr-radio__dot {
  background-color: var(--mgr-color-accent-base);
  border-color: var(--mgr-color-accent-base);
}

.mgr-radio__input:checked + .mgr-radio__dot::after {
  inset: 25% 25% 25% 25%;
}

.mgr-radio__input:focus-visible + .mgr-radio__dot {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-radio__input[aria-invalid='true'] + .mgr-radio__dot {
  border-color: var(--mgr-color-status-danger-ink);
}

.mgr-radio__input:disabled + .mgr-radio__dot {
  background-color: var(--mgr-color-surface-sunken);
  border-color: var(--mgr-color-border-subtle);
}

.mgr-radio__input:disabled:checked + .mgr-radio__dot {
  background-color: var(--mgr-color-text-disabled);
  border-color: var(--mgr-color-text-disabled);
}

.mgr-radio__label {
  min-width: 0;
}
</style>
