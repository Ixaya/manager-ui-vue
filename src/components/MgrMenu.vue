<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue';
import type { MenuItem } from '../types';
import { useClickOutside } from '../composables/useClickOutside';

defineOptions({ name: 'MgrMenu' });

const props = withDefaults(
  defineProps<{
    items: MenuItem[];
    /** Text of the trigger button. Use the #trigger slot for anything richer. */
    label?: string;
    align?: 'start' | 'end';
    /** Hides the chevron when the trigger is an icon. */
    hideChevron?: boolean;
  }>(),
  { label: 'Actions', align: 'start', hideChevron: false },
);

const emit = defineEmits<{ select: [id: string] }>();

const root = ref<HTMLElement | null>(null);
const trigger = useTemplateRef<HTMLButtonElement>('triggerRef');
const menu = useTemplateRef<HTMLElement>('menuRef');
const open = ref(false);
const active = ref(-1);



useClickOutside(root, open, () => close(false), trigger);

function menuButtons(): HTMLButtonElement[] {
  return Array.from(menu.value?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') ?? []);
}

function openMenu(focusFirst: boolean) {
  if (open.value) return;
  open.value = true;
  active.value = 0;
  if (focusFirst) nextTick(() => menuButtons()[0]?.focus());
}

function close(returnFocus = true) {
  if (!open.value) return;
  open.value = false;
  active.value = -1;
  if (returnFocus) trigger.value?.focus();
}

function moveFocus(index: number) {
  const buttons = menuButtons();
  if (buttons.length === 0) return;
  const next = (index + buttons.length) % buttons.length;
  active.value = next;
  buttons[next]?.focus();
}

function onMenuKeydown(event: KeyboardEvent) {
  const buttons = menuButtons();
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      moveFocus(current + 1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      moveFocus(current - 1);
      break;
    case 'Home':
      event.preventDefault();
      moveFocus(0);
      break;
    case 'End':
      event.preventDefault();
      moveFocus(buttons.length - 1);
      break;
    case 'Escape':
      event.preventDefault();
      close();
      break;
    case 'Tab':
      close(false);
      break;
  }
}

function choose(item: MenuItem) {
  if (item.disabled) return;
  emit('select', item.id);
  close();
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    if (!open.value) {
      event.preventDefault();
      openMenu(true);
    }
  }
  if (event.key === 'ArrowUp' && !open.value) {
    event.preventDefault();
    openMenu(false);
    nextTick(() => moveFocus(menuButtons().length - 1));
  }
}
</script>

<template>
  <div ref="root" class="mgr-menu">
    <button
      ref="triggerRef"
      class="mgr-menu__trigger"
      type="button"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="open ? close() : openMenu(true)"
      @keydown="onTriggerKeydown"
    >
      <slot name="trigger">
        {{ label }}
        <svg v-if="!hideChevron" class="mgr-menu__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </slot>
    </button>

    <Transition name="mgr-menu">
      <ul
        v-if="open"
        ref="menuRef"
        class="mgr-menu__list"
        :class="`mgr-menu__list--${align}`"
        role="menu"
        @keydown="onMenuKeydown"
      >
        <template v-for="item in items" :key="item.id">
          <li v-if="item.separatorBefore" class="mgr-menu__separator" role="separator" />
          <li role="none">
            <button
              class="mgr-menu__item"
              :class="{ 'mgr-menu__item--danger': item.danger }"
              type="button"
              role="menuitem"
              :disabled="item.disabled"
              tabindex="-1"
              @click="choose(item)"
            >
              {{ item.label }}
            </button>
          </li>
        </template>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.mgr-menu {
  position: relative;
  display: inline-flex;
  font-family: var(--mgr-font-family-sans);
}

.mgr-menu__trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--mgr-space-6);
  height: var(--mgr-size-control-md);
  padding: 0 var(--mgr-space-8);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-medium);
  color: var(--mgr-color-text-primary);
  background: none;
  border: var(--mgr-size-border) solid transparent;
  border-radius: var(--mgr-radius-md);
  cursor: pointer;
}

.mgr-menu__trigger:hover {
  background-color: var(--mgr-color-surface-hover);
}

.mgr-menu__trigger:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-menu__trigger[aria-expanded='true'] {
  background-color: var(--mgr-color-surface-hover);
}

.mgr-menu__chevron {
  width: var(--mgr-size-icon-sm);
  height: var(--mgr-size-icon-sm);
  color: var(--mgr-color-text-secondary);
}

.mgr-menu__list {
  position: absolute;
  z-index: var(--mgr-z-dropdown);
  top: calc(100% + var(--mgr-space-4));
  min-width: calc(var(--mgr-size-sidebar) * 0.7);
  margin: 0;
  padding: var(--mgr-space-4);
  list-style: none;
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
  box-shadow: var(--mgr-shadow-md);
}

.mgr-menu__list--start {
  left: 0;
}

.mgr-menu__list--end {
  right: 0;
}

.mgr-menu__item {
  display: block;
  width: 100%;
  padding: var(--mgr-space-6) var(--mgr-space-8);
  text-align: start;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-primary);
  background: none;
  border: 0;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.mgr-menu__item:hover:not(:disabled),
.mgr-menu__item:focus-visible {
  background-color: var(--mgr-color-surface-hover);
  outline: none;
}

.mgr-menu__item:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: calc(var(--mgr-size-focus-ring) * -1);
}

.mgr-menu__item--danger {
  color: var(--mgr-color-status-danger-ink);
}

.mgr-menu__item:disabled {
  color: var(--mgr-color-text-disabled);
  cursor: not-allowed;
}

.mgr-menu__separator {
  height: var(--mgr-size-border);
  margin: var(--mgr-space-4) 0;
  background-color: var(--mgr-color-border-subtle);
}

.mgr-menu-enter-active,
.mgr-menu-leave-active {
  transition:
    opacity var(--mgr-duration-fast) var(--mgr-easing-standard),
    transform var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-menu-enter-from,
.mgr-menu-leave-to {
  opacity: 0;
  transform: translateY(calc(var(--mgr-space-4) * -1));
}
</style>
