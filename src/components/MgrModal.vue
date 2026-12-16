<script setup lang="ts">
import { computed, onBeforeUnmount, useId, useTemplateRef, watch } from 'vue';
import { useFocusTrap } from '../composables/useFocusTrap';

defineOptions({ name: 'MgrModal' });

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    size?: 'sm' | 'md' | 'lg';
    /** A modal that cannot be dismissed is a modal that traps people. Keep it true. */
    dismissible?: boolean;
    closeLabel?: string;
  }>(),
  { description: '', size: 'md', dismissible: true, closeLabel: 'Close' },
);

const open = defineModel<boolean>({ default: false });
const emit = defineEmits<{ close: [] }>();

const generated = useId();
const panel = useTemplateRef<HTMLElement>('panelRef');
useFocusTrap(panel, open);

const width = computed(
  () => ({ sm: 'var(--mgr-size-modal-sm)', md: 'var(--mgr-size-modal-md)', lg: 'var(--mgr-size-modal-lg)' })[props.size],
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
    <Transition name="mgr-fade">
      <div v-if="open" class="mgr-modal" @click.self="close">
        <div
          ref="panelRef"
          class="mgr-modal__panel"
          :style="{ maxWidth: width }"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="`${generated}-title`"
          :aria-describedby="description ? `${generated}-description` : undefined"
          tabindex="-1"
        >
          <header class="mgr-modal__header">
            <div class="mgr-modal__heading">
              <h2 :id="`${generated}-title`" class="mgr-modal__title">{{ title }}</h2>
              <p v-if="description" :id="`${generated}-description`" class="mgr-modal__description">{{ description }}</p>
            </div>
            <button v-if="dismissible" class="mgr-modal__close" type="button" :aria-label="closeLabel" @click="close">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </button>
          </header>

          <div class="mgr-modal__body"><slot /></div>

          <footer v-if="$slots.footer" class="mgr-modal__footer"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mgr-modal {
  position: fixed;
  inset: 0;
  z-index: var(--mgr-z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--mgr-space-16);
  background-color: var(--mgr-color-surface-overlay);
  font-family: var(--mgr-font-family-sans);
}

.mgr-modal__panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: calc(100vh - var(--mgr-space-32));
  overflow: hidden;
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-lg);
  box-shadow: var(--mgr-shadow-lg);
}

.mgr-modal__panel:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--mgr-space-12);
  padding: var(--mgr-space-16) var(--mgr-space-20) var(--mgr-space-12);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-modal__heading {
  min-width: 0;
}

.mgr-modal__title {
  margin: 0;
  font-size: var(--mgr-font-size-xl);
  font-weight: var(--mgr-font-weight-semibold);
  line-height: var(--mgr-line-height-tight);
  letter-spacing: var(--mgr-tracking-tight);
  color: var(--mgr-color-text-primary);
}

.mgr-modal__description {
  margin: var(--mgr-space-4) 0 0;
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-secondary);
}

.mgr-modal__close {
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

.mgr-modal__close svg {
  width: var(--mgr-size-icon-md);
  height: var(--mgr-size-icon-md);
}

.mgr-modal__close:hover {
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-hover);
}

.mgr-modal__close:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-modal__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: var(--mgr-space-20);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-secondary);
}

.mgr-modal__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-12) var(--mgr-space-20);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  background-color: var(--mgr-color-surface-sunken);
}

.mgr-fade-enter-active,
.mgr-fade-leave-active {
  transition: opacity var(--mgr-duration-base) var(--mgr-easing-standard);
}

.mgr-fade-enter-from,
.mgr-fade-leave-to {
  opacity: 0;
}
</style>
