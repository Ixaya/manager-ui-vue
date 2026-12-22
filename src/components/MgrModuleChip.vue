<script setup lang="ts">
import { computed } from 'vue';
import { firstKnownCategory, moduleInitials, sanitizeIcon } from '../lib/module-icon';

defineOptions({ name: 'MgrModuleChip' });

/**
 * The sign of one module: a square in the colour of its category, holding either
 * the icon the manifest declares or the two initials of its name.
 *
 * The box is the same in both cases — and in all three sizes — so a list does not
 * move when a module arrives without an icon, and a third-party row lines up with
 * a first-party one.
 *
 * The chip is decoration, never a control: no tabindex, no hover, no cursor. The
 * module's name is always next to it (in the card and in the catalog), so the
 * whole element is `aria-hidden`: announcing it would say «ID» or read an icon
 * nobody can act on. A chip used without a name beside it is a different
 * component, one that would need `role="img"` and a label.
 */
const props = withDefaults(
  defineProps<{
    /** The module slug. The initials come from it: `content_wiki` → `CW`. */
    name: string;
    /** The SVG document as text, as the registry read it from `catalog.icon`. */
    icon?: string | null;
    /** One slug, the manifest's `catalog.categories`, or nothing. */
    category?: string | readonly string[] | null;
    /** `md` 64 in the catalog, `lg` 96 in the module's own page, `bare` 32 in a dense row. */
    size?: 'md' | 'lg' | 'bare';
  }>(),
  { icon: null, category: null, size: 'md' },
);

const glyph = computed(() => sanitizeIcon(props.icon));
const initials = computed(() => moduleInitials(props.name));
const category = computed(() => firstKnownCategory(props.category));
</script>

<template>
  <span class="mgr-chip" :class="`mgr-chip--${size}`" :data-category="category" aria-hidden="true">
    <span v-if="glyph" class="mgr-chip__glyph" v-html="glyph" />
    <template v-else>{{ initials }}</template>
  </span>
</template>

<style scoped>
/*
 * Geometry, one rule: 16 px of air per side.
 *   chip 64 → glyph 32        chip 96 → glyph 64
 * The glyph never goes below 32 px: it is the size at which the ten icons were
 * measured and told apart. `bare` is the dense row (42 px): the glyph alone, no
 * field, no hairline.
 */
.mgr-chip {
  box-sizing: border-box;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  inline-size: 64px;
  block-size: 64px;
  /* No category (or one nobody knows): a sunken surface and a hairline. The
     absence is visible; it never borrows another category's colour. */
  color: var(--mgr-color-text-secondary);
  background-color: var(--mgr-color-surface-sunken);
  border: var(--mgr-size-border) solid var(--mgr-color-border-control);
  border-radius: var(--mgr-radius-lg);
  font-family: var(--mgr-font-family-sans);
  font-size: 26px;
  font-weight: var(--mgr-font-weight-semibold);
  line-height: 1;
  letter-spacing: 0.01em;
  text-transform: uppercase;
  font-variant-ligatures: none;
  overflow: hidden;
  cursor: default;
  user-select: none;
  -webkit-user-select: none;
}

.mgr-chip--lg {
  inline-size: 96px;
  block-size: 96px;
  font-size: 38px;
}

.mgr-chip--bare {
  inline-size: 32px;
  block-size: 32px;
  font-size: 13px;
  background-color: transparent;
  border-color: transparent;
}

.mgr-chip__glyph {
  display: inline-flex;
}

/* `:deep` because the SVG is inserted as markup: it carries no scope attribute. */
.mgr-chip__glyph :deep(svg) {
  display: block;
  inline-size: 32px;
  block-size: 32px;
}

.mgr-chip--lg .mgr-chip__glyph :deep(svg) {
  inline-size: 64px;
  block-size: 64px;
}

.mgr-chip[data-category='content'] {
  color: var(--mgr-catalog-content-ink);
  background-color: var(--mgr-catalog-content-field);
  border-color: transparent;
}

.mgr-chip[data-category='identity'] {
  color: var(--mgr-catalog-identity-ink);
  background-color: var(--mgr-catalog-identity-field);
  border-color: transparent;
}

.mgr-chip[data-category='security'] {
  color: var(--mgr-catalog-security-ink);
  background-color: var(--mgr-catalog-security-field);
  border-color: transparent;
}

.mgr-chip[data-category='operations'] {
  color: var(--mgr-catalog-operations-ink);
  background-color: var(--mgr-catalog-operations-field);
  border-color: transparent;
}

.mgr-chip[data-category='platform'] {
  color: var(--mgr-catalog-platform-ink);
  background-color: var(--mgr-catalog-platform-field);
  border-color: transparent;
}

/* The dense row keeps the ink of the category: only the field goes away. Two
   classes, declared after the category rules, so it wins without `!important`. */
.mgr-chip.mgr-chip--bare {
  background-color: transparent;
  border-color: transparent;
}
</style>
