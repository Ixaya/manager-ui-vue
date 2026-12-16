<script setup lang="ts">
import { computed } from 'vue';
import type { RestError, StateVariant } from '../types';
import MgrSpinner from './MgrSpinner.vue';
import MgrButton from './MgrButton.vue';

defineOptions({ name: 'MgrState' });

/**
 * The four states of a Manager screen, in the component rather than in each page.
 *
 * `error` renders the framework's REST error contract: `message` is the specific
 * sentence, the diagnostics under `error` are shown once in small type for
 * whoever has to file the bug. Nothing here can print `[object Object]`, and a
 * suppressed 5xx — which arrives with no diagnostics at all — still reads as a
 * sentence instead of a blank panel.
 */
const props = withDefaults(
  defineProps<{
    variant: StateVariant;
    /** Defaults are per variant; override when the screen knows more. */
    title?: string;
    description?: string;
    actionLabel?: string;
    /** The envelope from a failed request, when the screen has one. */
    error?: RestError | null;
    /** The permission the caller lacks, for `forbidden`. */
    permission?: string;
    /** Inside a table or a card: less air, no page-sized heading. */
    dense?: boolean;
    /** Turn the retry button off when the screen offers its own recovery. */
    showAction?: boolean;
  }>(),
  { title: '', description: '', actionLabel: '', error: null, permission: '', dense: false, showAction: true },
);

const emit = defineEmits<{ action: [] }>();

const COPY: Record<StateVariant, { title: string; description: string; action: string }> = {
  empty: {
    title: 'Nothing here yet',
    description: 'There is nothing to show. When there is, it will appear here.',
    action: '',
  },
  loading: {
    title: 'Loading',
    description: '',
    action: '',
  },
  error: {
    title: 'This did not load',
    description: 'The server did not answer as expected. You can try again.',
    action: 'Try again',
  },
  forbidden: {
    title: 'You do not have access',
    description: 'Ask an administrator for the permission this page needs.',
    action: '',
  },
};

const copy = computed(() => COPY[props.variant]);

const title = computed(() => {
  if (props.title) return props.title;
  // The envelope's `message` is the specific sentence the server wrote.
  if (props.variant === 'error' && props.error?.message) return props.error.message;
  return copy.value.title;
});

const description = computed(() => props.description || copy.value.description);
const actionLabel = computed(() => (props.showAction ? props.actionLabel || copy.value.action : ''));

/** The categorical label plus the HTTP class — never the raw object. */
const diagnostic = computed(() => {
  const error = props.error;
  if (!error) return '';
  const parts: string[] = [];
  const detail = error.error;
  if (detail) {
    const categorical =
      detail.heading ?? detail.class ?? detail.severity ?? (detail.errno !== undefined ? `errno ${detail.errno}` : '');
    if (categorical) parts.push(String(categorical));
  }
  if (error.httpStatus) parts.push(`HTTP ${error.httpStatus}`);
  return parts.join(' · ');
});

const role = computed(() => (props.variant === 'error' ? 'alert' : props.variant === 'loading' ? 'status' : undefined));
const live = computed(() => (props.variant === 'loading' ? 'polite' : undefined));
</script>

<template>
  <div class="mgr-state" :class="{ 'mgr-state--dense': dense }" :role="role" :aria-live="live">
    <MgrSpinner v-if="variant === 'loading'" size="md" :label="title" />
    <svg v-else class="mgr-state__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <template v-if="variant === 'empty'">
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
        <path d="M3.5 10.5h17" fill="none" stroke="currentColor" stroke-width="1.5" />
      </template>
      <template v-else-if="variant === 'error'">
        <path d="M12 4.5 21 19.5H3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M12 10v4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <circle cx="12" cy="17" r="0.9" fill="currentColor" />
      </template>
      <template v-else>
        <rect x="5" y="10.5" width="14" height="9.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </template>
    </svg>

    <p class="mgr-state__title">{{ title }}</p>
    <p v-if="description" class="mgr-state__description">{{ description }}</p>
    <p v-if="permission" class="mgr-state__meta">Required permission: <code>{{ permission }}</code></p>
    <p v-if="diagnostic" class="mgr-state__meta mgr-state__meta--diagnostic">{{ diagnostic }}</p>
    <MgrButton v-if="actionLabel" variant="secondary" size="sm" @click="emit('action')">{{ actionLabel }}</MgrButton>
    <slot />
  </div>
</template>

<style scoped>
.mgr-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-40) var(--mgr-space-24);
  font-family: var(--mgr-font-family-sans);
  max-width: calc(var(--mgr-size-measure) * 0.6);
}

.mgr-state--dense {
  padding: var(--mgr-space-20) var(--mgr-space-16);
  gap: var(--mgr-space-6);
}

.mgr-state__mark {
  width: var(--mgr-size-icon-lg);
  height: var(--mgr-size-icon-lg);
  color: var(--mgr-color-text-tertiary);
}

.mgr-state__title {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-semibold);
  line-height: var(--mgr-line-height-tight);
  color: var(--mgr-color-text-primary);
}

.mgr-state__description {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-secondary);
}

.mgr-state__meta {
  margin: 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-tertiary);
}

.mgr-state__meta code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-secondary);
}

.mgr-state__meta--diagnostic {
  padding: var(--mgr-space-2) var(--mgr-space-6);
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  background-color: var(--mgr-color-surface-sunken);
  border-radius: var(--mgr-radius-sm);
}

.mgr-state--dense .mgr-state__title {
  font-size: var(--mgr-font-size-sm);
}
</style>
