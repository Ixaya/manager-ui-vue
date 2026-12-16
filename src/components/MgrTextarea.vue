<script setup lang="ts">
import { computed, useAttrs, useId, useTemplateRef } from 'vue';
import { useField } from '../composables/useField';

defineOptions({ name: 'MgrTextarea', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    id?: string;
    name?: string;
    placeholder?: string;
    rows?: number;
    maxlength?: number;
    disabled?: boolean;
    readonly?: boolean;
    invalid?: boolean;
    /** Grow with the content instead of showing a scrollbar inside a form. */
    autoGrow?: boolean;
  }>(),
  { rows: 4, disabled: false, readonly: false, invalid: false, autoGrow: false },
);

const model = defineModel<string | null>();
const attrs = useAttrs();
const generated = useId();
const field = useField(`${generated}-textarea`);
const textarea = useTemplateRef<HTMLTextAreaElement>('textareaRef');

const textareaId = computed(() => props.id ?? field.id.value);
const isInvalid = computed(() => props.invalid || field.invalid.value);
const length = computed(() => (model.value ?? '').length);

const textareaAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs as Record<string, unknown>;
  return rest;
});

function grow() {
  const element = textarea.value;
  if (!element || !props.autoGrow) return;
  element.style.height = 'auto';
  element.style.height = `${element.scrollHeight}px`;
}
</script>

<template>
  <div class="mgr-textarea">
    <textarea
      ref="textareaRef"
      :id="textareaId"
      v-model="model"
      v-bind="textareaAttrs"
      class="mgr-control mgr-textarea__native"
      :name="name"
      :rows="rows"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="field.describedBy.value"
      :aria-required="field.required.value || undefined"
      @input="grow"
    />
    <!-- The counter is decoration: `maxlength` is what a screen reader announces,
         and a live region firing on every keystroke would talk over the person
         typing. -->
    <p v-if="maxlength" class="mgr-textarea__counter" aria-hidden="true">{{ length }} / {{ maxlength }}</p>
  </div>
</template>

<style scoped>
.mgr-textarea {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-4);
  width: 100%;
}

.mgr-textarea__native {
  display: block;
  padding: var(--mgr-space-6) var(--mgr-space-8);
  resize: vertical;
  min-height: var(--mgr-size-control-lg);
}

.mgr-textarea__counter {
  margin: 0;
  align-self: flex-end;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-xs);
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-tertiary);
}
</style>
