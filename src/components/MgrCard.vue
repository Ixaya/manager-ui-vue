<script setup lang="ts">
defineOptions({ name: 'MgrCard' });

const props = withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    /** 'none' when the card holds a table that brings its own padding. */
    padding?: 'none' | 'md';
    /** Turns the whole card into a control: hover, and a focus ring on the link. */
    interactive?: boolean;
  }>(),
  { title: '', subtitle: '', padding: 'md', interactive: false },
);

const hasHeader = () => Boolean(props.title || props.subtitle);
</script>

<template>
  <section class="mgr-card" :class="{ 'mgr-card--interactive': interactive, 'mgr-card--flush': padding === 'none' }">
    <header v-if="hasHeader() || $slots.header || $slots.actions" class="mgr-card__header">
      <div class="mgr-card__heading">
        <slot name="header">
          <h3 v-if="title" class="mgr-card__title">{{ title }}</h3>
          <p v-if="subtitle" class="mgr-card__subtitle">{{ subtitle }}</p>
        </slot>
      </div>
      <div v-if="$slots.actions" class="mgr-card__actions"><slot name="actions" /></div>
    </header>
    <div class="mgr-card__body"><slot /></div>
    <footer v-if="$slots.footer" class="mgr-card__footer"><slot name="footer" /></footer>
  </section>
</template>

<style scoped>
.mgr-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}

.mgr-card--interactive {
  transition:
    border-color var(--mgr-duration-fast) var(--mgr-easing-standard),
    background-color var(--mgr-duration-fast) var(--mgr-easing-standard);
}

.mgr-card--interactive:hover {
  border-color: var(--mgr-color-border-strong);
  background-color: var(--mgr-color-surface-hover);
}

.mgr-card:focus-within {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--mgr-space-12);
  padding: var(--mgr-space-12) var(--mgr-space-16);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-card__heading {
  min-width: 0;
}

.mgr-card__title {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-semibold);
  line-height: var(--mgr-line-height-tight);
  letter-spacing: var(--mgr-tracking-tight);
  color: var(--mgr-color-text-primary);
}

.mgr-card__subtitle {
  margin: var(--mgr-space-2) 0 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-text-tertiary);
}

.mgr-card__actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--mgr-space-6);
}

.mgr-card__body {
  flex: 1 1 auto;
  min-width: 0;
  padding: var(--mgr-space-16);
}

.mgr-card--flush .mgr-card__body {
  padding: 0;
}

.mgr-card__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--mgr-space-8);
  padding: var(--mgr-space-12) var(--mgr-space-16);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}
</style>
