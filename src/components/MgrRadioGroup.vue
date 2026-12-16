<script setup lang="ts">
import { computed, provide, useId } from 'vue';
import { RADIO_GROUP_KEY } from '../composables/useRadioGroup';

defineOptions({ name: 'MgrRadioGroup' });

const props = withDefaults(
  defineProps<{
    /** The question the radios answer. A group without it is a list of options
        nobody can interpret. */
    legend: string;
    hint?: string;
    error?: string | null;
    name?: string;
    disabled?: boolean;
    required?: boolean;
  }>(),
  { error: null, disabled: false, required: false },
);

const model = defineModel<string | number | null>();
const generated = useId();
const groupName = computed(() => props.name ?? `${generated}-radio`);
const hintId = computed(() => (props.hint ? `${generated}-hint` : undefined));
const errorId = computed(() => (props.error ? `${generated}-error` : undefined));
const describedBy = computed(() => [hintId.value, errorId.value].filter(Boolean).join(' ') || undefined);

provide(RADIO_GROUP_KEY, {
  name: groupName,
  value: model,
  invalid: computed(() => Boolean(props.error)),
  describedBy,
  select: (value: string | number) => {
    if (!props.disabled) model.value = value;
  },
});
</script>

<template>
  <fieldset class="mgr-radio-group" :disabled="disabled" :aria-invalid="error ? 'true' : undefined">
    <legend class="mgr-radio-group__legend">
      {{ legend }}
      <span v-if="required" class="mgr-radio-group__required" aria-hidden="true">*</span>
    </legend>
    <div class="mgr-radio-group__items">
      <slot />
    </div>
    <p v-if="hint" :id="hintId" class="mgr-hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="mgr-error" role="alert">{{ error }}</p>
  </fieldset>
</template>

<style scoped>
.mgr-radio-group {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
}

.mgr-radio-group:disabled {
  color: var(--mgr-color-text-disabled);
}

.mgr-radio-group__legend {
  padding: 0;
  margin-bottom: var(--mgr-space-6);
  font-size: var(--mgr-font-size-sm);
  font-weight: var(--mgr-font-weight-medium);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-secondary);
}

.mgr-radio-group:disabled .mgr-radio-group__legend {
  color: var(--mgr-color-text-disabled);
}

.mgr-radio-group__required {
  color: var(--mgr-color-status-danger-ink);
}

.mgr-radio-group__items {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-8);
}
</style>
