<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'MgrSpinner' });

const props = withDefaults(
  defineProps<{
    /** 'sm' inline next to a label, 'md' inside a panel, 'lg' for a full page. */
    size?: 'sm' | 'md' | 'lg';
    /** Announced to assistive technology. Never a bare "loading" icon. */
    label?: string;
    /** Inside a button the state is already announced by the button: no second status. */
    decorative?: boolean;
  }>(),
  { size: 'md', label: 'Loading', decorative: false },
);

const dimension = computed(
  () => ({ sm: 'var(--mgr-size-icon-sm)', md: 'var(--mgr-size-icon-lg)', lg: 'var(--mgr-size-control-lg)' })[props.size],
);
</script>

<template>
  <span class="mgr-spinner" :class="`mgr-spinner--${size}`" :role="decorative ? undefined : 'status'">
    <svg
      class="mgr-spinner__ring"
      :width="dimension"
      :height="dimension"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" stroke="var(--mgr-color-border-subtle)" stroke-width="2.5" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="var(--mgr-color-accent-base)"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </svg>
    <span v-if="!decorative" class="mgr-visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped>
.mgr-spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.mgr-spinner__ring {
  animation: mgr-spinner-rotate var(--mgr-duration-spin) linear infinite;
}

@keyframes mgr-spinner-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* A rotating ring is decoration, not information: the label carries the state.
   With reduced motion the ring holds still and the words still say what is happening. */
@media (prefers-reduced-motion: reduce) {
  .mgr-spinner__ring {
    animation: none;
  }
}
</style>
