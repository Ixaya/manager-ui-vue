<script setup lang="ts">
import { computed, onBeforeUnmount, useId, useTemplateRef, watch } from 'vue';
import { useFocusTrap } from '../composables/useFocusTrap';

defineOptions({ name: 'MgrDrawer' });

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** 'end' is the side that does not cover the reading edge in a left-to-right UI. */
    side?: 'start' | 'end';
    size?: 'sm' | 'md' | 'lg';
    dismissible?: boolean;
    closeLabel?: string;
  }>(),
  { description: '', side: 'end', size: 'md', dismissible: true, closeLabel: 'Close' },
);

const open = defineModel<boolean>({ default: false });
const emit = defineEmits<{ close: [] }>();

const generated = useId();
const panel = useTemplateRef<HTMLElement>('panelRef');
useFocusTrap(panel, open);

const width = computed(
  () => ({ sm: 'var(--mgr-size-drawer-sm)', md: 'var(--mgr-size-drawer)', lg: 'var(--mgr-size-drawer-lg)' })[props.size],
);

function close() {
  if (!props.dismissible) return;
  open.value = false;
  emit('close');
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close();
}

watch(open, (isOpen) => {
  if (typeof document === 'undefined') return;
  if (isOpen) document.addEventListener('keydown', onKeydown);
  else document.removeEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return;
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="mgr-drawer">
      <div v-if="open" class="mgr-drawer" :class="`mgr-drawer--${side}`" @click.self="close">
        <div
          ref="panelRef"
          class="mgr-drawer__panel"
          :style="{ maxWidth: width }"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="`${generated}-title`"
          :aria-describedby="description ? `${generated}-description` : undefined"
          tabindex="-1"
        >
          <header class="mgr-drawer__header">
            <div class="mgr-drawer__heading">
              <h2 :id="`${generated}-title`" class="mgr-drawer__title">{{ title }}</h2>
              <p v-if="description" :id="`${generated}-description`" class="mgr-drawer__description">{{ description }}</p>
            </div>
            <button v-if="dismissible" class="mgr-drawer__close" type="button" :aria-label="closeLabel" @click="close">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </button>
          </header>

          <div class="mgr-drawer__body"><slot /></div>

          <footer v-if="$slots.footer" class="mgr-drawer__footer"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mgr-drawer {
  position: fixed;
  inset: 0;
  z-index: var(--mgr-z-modal);
  display: flex;
  background-color: var(--mgr-color-surface-overlay);
  font-family: var(--mgr-font-family-sans);
}

.mgr-drawer--end {
  justify-content: flex-end;
}

.mgr-drawer--start {
  justify-content: flex-start;
}

.mgr-drawer__panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: var(--mgr-color-surface-raised);
  box-shadow: var(--mgr-shadow-lg);
}

.mgr-drawer--end .mgr-drawer__panel {
  border-left: var(--mgr-size-border) solid var(--mgr-color-border-strong);
}

.mgr-drawer--start .mgr-drawer__panel {
  border-right: var(--mgr-size-border) solid var(--mgr-color-border-strong);
}

.mgr-drawer__panel:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-drawer__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--mgr-space-12);
  padding: var(--mgr-space-16) var(--mgr-space-20) var(--mgr-space-12);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-drawer__heading {
  min-width: 0;
}

.mgr-drawer__title {
  margin: 0;
  font-size: var(--mgr-font-size-lg);
  font-weight: var(--mgr-font-weight-semibold);
  line-height: var(--mgr-line-height-tight);
  letter-spacing: var(--mgr-tracking-tight);
  color: var(--mgr-color-text-primary);
}

.mgr-drawer__description {
  margin: var(--mgr-space-4) 0 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-secondary);
}

.mgr-drawer__close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--mgr-size-control-sm);
  height: var(--mgr-size-control-sm);
  padding: 0;
  color: var(--mgr-color-text-secondary);
  background: none;
  border: var(--mgr-size-border) solid transparent;
  border-radius: var(--mgr-radius-sm);
  cursor: pointer;
}

.mgr-drawer__close svg {
  width: var(--mgr-size-icon-md);
  height: var(--mgr-size-icon-md);
}

.mgr-drawer__close:hover {
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-hover);
}

.mgr-drawer__close:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-drawer__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: var(--mgr-space-20);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-secondary);
}

.mgr-drawer__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-12) var(--mgr-space-20);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  background-color: var(--mgr-color-surface-sunken);
}

.mgr-drawer-enter-active,
.mgr-drawer-leave-active {
  transition: opacity var(--mgr-duration-base) var(--mgr-easing-standard);
}

.mgr-drawer-enter-from,
.mgr-drawer-leave-to {
  opacity: 0;
}
</style>
