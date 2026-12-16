<script setup lang="ts">
import { computed } from 'vue';
import { byId } from '../sections';

/**
 * One block of the gallery: the thing, why it exists, the words a keyboard user
 * needs, its props, and the examples themselves.
 */
const props = defineProps<{
  id: string;
  /** Extra line under the title, when the intent needs a second sentence. */
  detail?: string;
}>();

const section = computed(() => byId(props.id));
</script>

<template>
  <section :id="id" class="demo" :aria-labelledby="`${id}-title`">
    <header class="demo__header">
      <h2 :id="`${id}-title`" class="demo__title">{{ section?.title ?? id }}</h2>
      <p v-if="section?.intent || detail" class="demo__intent">{{ section?.intent }} {{ detail }}</p>
    </header>

    <div class="demo__body">
      <slot />
    </div>

    <div v-if="section?.keyboard?.length" class="demo__notes">
      <h3 class="demo__notes-title">Keyboard</h3>
      <ul class="demo__notes-list">
        <li v-for="line in section.keyboard" :key="line">{{ line }}</li>
      </ul>
    </div>

    <details v-if="section?.props?.length" class="demo__props">
      <summary class="demo__props-summary">Props ({{ section.props.length }})</summary>
      <div class="scroll-x" tabindex="0" role="region" :aria-label="`Props of ${section?.title}, scrollable`">
      <table class="demo__table">
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in section.props" :key="row.name">
            <th scope="row" class="demo__prop-name">{{ row.name }}</th>
            <td class="demo__prop-type">{{ row.type }}</td>
            <td class="demo__prop-default">{{ row.default ?? '—' }}</td>
            <td>{{ row.note ?? '' }}</td>
          </tr>
        </tbody>
      </table>
      </div>
    </details>
  </section>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-16);
  padding: var(--mgr-space-32) 0;
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  scroll-margin-top: var(--mgr-space-64);
}

.demo:first-of-type {
  border-top: 0;
  padding-top: var(--mgr-space-8);
}

.demo__header {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-6);
  max-width: calc(var(--mgr-size-measure) * 0.72);
}

.demo__title {
  margin: 0;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-xl);
  font-weight: var(--mgr-font-weight-semibold);
  letter-spacing: var(--mgr-tracking-tight);
  line-height: var(--mgr-line-height-tight);
  color: var(--mgr-color-text-primary);
}

.demo__intent {
  margin: 0;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-normal);
  color: var(--mgr-color-text-secondary);
}

.demo__body {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-16);
}

.demo__notes {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-4);
  padding: var(--mgr-space-12) var(--mgr-space-16);
  background-color: var(--mgr-color-surface-sunken);
  border-radius: var(--mgr-radius-md);
}

.demo__notes-title {
  margin: 0;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  font-weight: var(--mgr-font-weight-semibold);
  color: var(--mgr-color-text-secondary);
}

.demo__notes-list {
  margin: 0;
  padding-left: var(--mgr-space-16);
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}

.demo__props-summary {
  cursor: pointer;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  font-weight: var(--mgr-font-weight-medium);
  color: var(--mgr-color-accent-base);
  padding: var(--mgr-space-4) 0;
}

.demo__props-summary:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.scroll-x {
  max-width: 100%;
  overflow-x: auto;
}

.scroll-x:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.demo__table {
  width: 100%;
  min-width: 32rem;
  margin-top: var(--mgr-space-8);
  border-collapse: collapse;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
  text-align: start;
}

.demo__table th,
.demo__table td {
  padding: var(--mgr-space-6) var(--mgr-space-8);
  text-align: start;
  vertical-align: top;
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  color: var(--mgr-color-text-secondary);
}

.demo__table thead th {
  color: var(--mgr-color-text-primary);
  font-weight: var(--mgr-font-weight-semibold);
  border-bottom-color: var(--mgr-color-border-strong);
}

.demo__prop-name,
.demo__prop-type,
.demo__prop-default {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-primary);
}
</style>
