<script setup lang="ts">
import { computed, provide, useId } from 'vue';
import { FIELD_KEY } from '../composables/useField';

defineOptions({ name: 'MgrFormField' });

const props = withDefaults(
  defineProps<{
    label?: string;
    /** Shown under the control, always — a hint that disappears when the field
        is wrong is the moment the person needs it most. */
    hint?: string;
    /** The message to show when the value is not acceptable. Presence = invalid. */
    error?: string | null;
    required?: boolean;
    /** Point at a control that lives outside this component. */
    id?: string;
  }>(),
  { error: null, required: false },
);

const generated = useId();
const controlId = computed(() => props.id ?? `${generated}-control`);
const hintId = computed(() => (props.hint ? `${generated}-hint` : undefined));
const errorId = computed(() => (props.error ? `${generated}-error` : undefined));
const describedBy = computed(
  () => [hintId.value, errorId.value].filter(Boolean).join(' ') || undefined,
);

provide(FIELD_KEY, {
  id: controlId,
  describedBy,
  invalid: computed(() => Boolean(props.error)),
  required: computed(() => props.required),
});
</script>

<template>
  <div class="mgr-field">
    <label v-if="label" class="mgr-label" :for="controlId">
      {{ label }}
      <span v-if="required" class="mgr-label__required" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="hint" :id="hintId" class="mgr-hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="mgr-error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.mgr-field {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
}
</style>
