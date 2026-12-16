<script setup lang="ts">
import type { BreadcrumbItem } from '../types';

defineOptions({ name: 'MgrBreadcrumbs' });

/**
 * No collapsing. Hiding crumbs behind an ellipsis hides navigation, and a
 * trail that only sometimes shows the middle is a trail nobody trusts: the list
 * wraps instead, and on a narrow screen it scrolls.
 */
withDefaults(
  defineProps<{
    items: BreadcrumbItem[];
    label?: string;
  }>(),
  { label: 'Breadcrumb' },
);
</script>

<template>
  <nav class="mgr-breadcrumbs" :aria-label="label">
    <ol class="mgr-breadcrumbs__list">
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`" class="mgr-breadcrumbs__item">
        <a v-if="item.href && index < items.length - 1" class="mgr-breadcrumbs__link" :href="item.href">{{ item.label }}</a>
        <span v-else class="mgr-breadcrumbs__text" :aria-current="index === items.length - 1 ? 'page' : undefined">
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.mgr-breadcrumbs {
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
  font-size: var(--mgr-font-size-sm);
}

.mgr-breadcrumbs__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mgr-breadcrumbs__item {
  display: inline-flex;
  align-items: center;
  gap: var(--mgr-space-4);
  min-width: 0;
}

.mgr-breadcrumbs__item + .mgr-breadcrumbs__item::before {
  content: '/';
  color: var(--mgr-color-text-tertiary);
}

.mgr-breadcrumbs__link {
  color: var(--mgr-color-accent-base);
  text-decoration: none;
  border-radius: var(--mgr-radius-sm);
}

.mgr-breadcrumbs__link:hover {
  text-decoration: underline;
  text-underline-offset: var(--mgr-space-2);
}

.mgr-breadcrumbs__link:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.mgr-breadcrumbs__text {
  color: var(--mgr-color-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mgr-breadcrumbs__item:last-child .mgr-breadcrumbs__text {
  color: var(--mgr-color-text-primary);
  font-weight: var(--mgr-font-weight-medium);
}
</style>
