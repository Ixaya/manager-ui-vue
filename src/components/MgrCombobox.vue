<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue';
import { useClickOutside } from '../composables/useClickOutside';
import { useField } from '../composables/useField';
import type { ComboboxOption } from '../types';

defineOptions({ name: 'MgrCombobox' });

const props = withDefaults(
  defineProps<{
    options: ComboboxOption[];
    id?: string;
    name?: string;
    size?: 'sm' | 'md' | 'lg';
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    emptyText?: string;
    /** What the results region is counting, e.g. "customers". */
    resultsNoun?: string;
  }>(),
  {
    size: 'md',
    placeholder: '',
    emptyText: 'No matches',
    disabled: false,
    invalid: false,
    resultsNoun: 'results',
  },
);

const model = defineModel<string | number | null>();
const generated = useId();
const field = useField(`${generated}-combobox`);

const root = ref<HTMLElement | null>(null);
const input = useTemplateRef<HTMLInputElement>('inputRef');
const listbox = useTemplateRef<HTMLElement>('listboxRef');
const open = ref(false);
const query = ref('');
const activeIndex = ref(-1);

const listboxId = `${generated}-listbox`;
const optionId = (index: number) => `${generated}-option-${index}`;
const inputId = computed(() => props.id ?? field.id.value);
const isInvalid = computed(() => props.invalid || field.invalid.value);

const selected = computed(() => props.options.find((option) => option.value === model.value) ?? null);
const displayValue = computed(() => (open.value ? query.value : (selected.value?.label ?? '')));

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  if (!open.value || needle === '') return props.options;
  return props.options.filter((option) => option.label.toLowerCase().includes(needle));
});

const activeId = computed(() =>
  open.value && activeIndex.value >= 0 && filtered.value[activeIndex.value] ? optionId(activeIndex.value) : undefined,
);

function openList() {
  if (props.disabled || open.value) return;
  open.value = true;
  query.value = '';
  activeIndex.value = firstEnabled(-1, 1);
  nextTick(scrollActiveIntoView);
}

function closeList() {
  open.value = false;
  query.value = '';
  activeIndex.value = -1;
}

useClickOutside(root, open, closeList);

function firstEnabled(from: number, direction: 1 | -1): number {
  const items = filtered.value;
  for (let index = from + direction; index >= 0 && index < items.length; index += direction) {
    if (!items[index]?.disabled) return index;
  }
  return from;
}

function scrollActiveIntoView() {
  const element = listbox.value?.querySelector<HTMLElement>(`#${CSS.escape(optionId(activeIndex.value))}`);
  element?.scrollIntoView({ block: 'nearest' });
}

function move(direction: 1 | -1) {
  if (!open.value) {
    openList();
    return;
  }
  if (filtered.value.length === 0) return;
  const next = firstEnabled(activeIndex.value, direction);
  // Wrap: from the last option, Down returns to the first.
  activeIndex.value = next === activeIndex.value && direction === 1 ? firstEnabled(-1, 1) : next;
  nextTick(scrollActiveIntoView);
}

function choose(option: ComboboxOption) {
  if (option.disabled) return;
  model.value = option.value;
  closeList();
  input.value?.focus();
}

function onInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value;
  open.value = true;
  activeIndex.value = filtered.value.length > 0 && !filtered.value[0]?.disabled ? 0 : firstEnabled(-1, 1);
}

function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      move(1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      move(-1);
      break;
    case 'Home':
      if (!open.value) return;
      event.preventDefault();
      activeIndex.value = firstEnabled(-1, 1);
      break;
    case 'End':
      if (!open.value) return;
      event.preventDefault();
      activeIndex.value = firstEnabled(filtered.value.length, -1);
      break;
    case 'Enter': {
      if (!open.value) return;
      event.preventDefault();
      const option = filtered.value[activeIndex.value];
      if (option) choose(option);
      break;
    }
    case 'Escape':
      if (!open.value) return;
      event.preventDefault();
      closeList();
      break;
    case 'Tab':
      if (open.value) closeList();
      break;
  }
}

function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  if (next && root.value?.contains(next)) return;
  closeList();
}

watch(open, (isOpen) => {
  if (!isOpen) query.value = '';
});

function clear() {
  model.value = null;
  input.value?.focus();
}

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
  <div ref="root" class="mgr-combobox" @focusout="onFocusOut">
    <div class="mgr-combobox__control" :class="[`mgr-combobox__control--${size}`, { 'mgr-combobox__control--invalid': isInvalid }]">
      <input
        ref="inputRef"
        :id="inputId"
        class="mgr-combobox__input"
        :value="displayValue"
        type="text"
        role="combobox"
        autocomplete="off"
        :name="name"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-expanded="open"
        :aria-controls="listboxId"
        :aria-activedescendant="activeId"
        :aria-autocomplete="'list'"
        :aria-invalid="isInvalid || undefined"
        :aria-describedby="field.describedBy.value"
        :aria-required="field.required.value || undefined"
        @input="onInput"
        @keydown="onKeydown"
        @mousedown="openList"
      />
      <button
        v-if="model !== null && model !== undefined && !disabled"
        class="mgr-combobox__clear"
        type="button"
        aria-label="Clear selection"
        @mousedown.prevent
        @click="clear"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M4.5 4.5 11.5 11.5 M11.5 4.5 4.5 11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <svg class="mgr-combobox__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    </div>

    <ul
      v-if="open"
      :id="listboxId"
      ref="listboxRef"
      class="mgr-combobox__listbox"
      role="listbox"
      tabindex="-1"
    >
      <template v-if="filtered.length > 0">
        <li
          v-for="(option, index) in filtered"
          :id="optionId(index)"
          :key="option.value"
          class="mgr-combobox__option"
          :class="{ 'mgr-combobox__option--active': index === activeIndex, 'mgr-combobox__option--selected': option.value === model }"
          role="option"
          :aria-selected="option.value === model"
          :aria-disabled="option.disabled || undefined"
          @mousedown.prevent
          @mousemove="activeIndex = index"
          @click="choose(option)"
        >
          <span class="mgr-combobox__option-label">{{ option.label }}</span>
          <span v-if="option.hint" class="mgr-combobox__option-hint">{{ option.hint }}</span>
          <svg
            v-if="option.value === model"
            class="mgr-combobox__option-tick"
            viewBox="0 0 12 12"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M2.5 6.2 4.9 8.6 9.5 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </li>
      </template>
      <li v-else class="mgr-combobox__empty" role="presentation">{{ emptyText }}</li>
    </ul>

    <p class="mgr-visually-hidden" role="status">
      <template v-if="open">{{ filtered.length }} {{ resultsNoun }}</template>
    </p>
  </div>
</template>

<style scoped>
.mgr-combobox {
  position: relative;
  width: 100%;
  font-family: var(--mgr-font-family-sans);
}

.mgr-combobox__control {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--mgr-space-4);
  min-height: var(--mgr-size-control-md);
  padding: 0 var(--mgr-space-8);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-md);
  transition:
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-combobox__control:hover {
  border-color: var(--mgr-color-accent-base);
}

.mgr-combobox__control:has(.mgr-combobox__input:focus-visible) {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-combobox__control--invalid {
  border-color: var(--mgr-color-status-danger-ink);
  border-width: var(--mgr-size-focus-ring);
  padding-left: calc(var(--mgr-space-8) - var(--mgr-size-border));
  padding-right: calc(var(--mgr-space-8) - var(--mgr-size-border));
}

.mgr-combobox__control--sm {
  min-height: var(--mgr-size-control-sm);
  padding: 0 var(--mgr-space-6);
}

.mgr-combobox__control--lg {
  min-height: var(--mgr-size-control-lg);
  padding: 0 var(--mgr-space-12);
}

.mgr-combobox__input {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  color: var(--mgr-color-text-primary);
  background: none;
  border: 0;
  outline: none;
}

.mgr-combobox__control--sm .mgr-combobox__input {
  font-size: var(--mgr-font-size-sm);
}

.mgr-combobox__control--lg .mgr-combobox__input {
  font-size: var(--mgr-font-size-lg);
}

.mgr-combobox__input::placeholder {
  color: var(--mgr-color-text-tertiary);
  opacity: 1;
}

.mgr-combobox__input:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-combobox__clear,
.mgr-combobox__chevron {
  flex: none;
  width: var(--mgr-size-icon-md);
  height: var(--mgr-size-icon-md);
  color: var(--mgr-color-text-tertiary);
}

.mgr-combobox__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: none;
  border: 0;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.mgr-combobox__clear:hover {
  color: var(--mgr-color-text-primary);
}

.mgr-combobox__clear:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-combobox__listbox {
  position: absolute;
  z-index: var(--mgr-z-dropdown);
  top: calc(100% + var(--mgr-space-4));
  left: 0;
  right: 0;
  max-height: calc(var(--mgr-size-row) * 7);
  margin: 0;
  padding: var(--mgr-space-4);
  overflow-y: auto;
  list-style: none;
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
  box-shadow: var(--mgr-shadow-md);
}

.mgr-combobox__option {
  display: flex;
  align-items: center;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-6) var(--mgr-space-8);
  border-radius: var(--mgr-radius-sm);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-primary);
  cursor: pointer;
}

.mgr-combobox__option--active {
  background-color: var(--mgr-color-surface-hover);
}

.mgr-combobox__option--selected {
  color: var(--mgr-color-accent-base);
  font-weight: var(--mgr-font-weight-medium);
}

.mgr-combobox__option[aria-disabled='true'] {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-combobox__option-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mgr-combobox__option-hint {
  flex: none;
  font-size: var(--mgr-font-size-sm);
  color: var(--mgr-color-text-tertiary);
}

.mgr-combobox__option-tick {
  flex: none;
  width: var(--mgr-space-12);
  height: var(--mgr-space-12);
}

.mgr-combobox__empty {
  padding: var(--mgr-space-6) var(--mgr-space-8);
  font-size: var(--mgr-font-size-md);
  color: var(--mgr-color-text-tertiary);
}
</style>
