<script setup lang="ts">
import { computed } from 'vue';
import MgrState from './MgrState.vue';
import { usePermissionsGate } from '../composables/usePermissions';

defineOptions({ name: 'MgrPermissionGate' });

/**
 * Shows or hides what the person is allowed to see, from the framework's `can()`.
 *
 * `fallback="hide"` for a control or a menu entry — an item you cannot use is
 * noise. `fallback="state"` for a region or a page: there the honest answer is a
 * named permission, not a blank space that looks like a bug.
 *
 * It fails closed. If nothing provided `can()`, the gate hides its content
 * rather than assuming permission, because a control shown by accident is a 403
 * that arrives one click later, with no explanation.
 */
const props = withDefaults(
  defineProps<{
    /** One permission, or several. Empty means "anyone signed in". */
    require?: string | string[];
    mode?: 'all' | 'any';
    fallback?: 'hide' | 'state';
    /** Less air when the state sits inside a card. */
    dense?: boolean;
  }>(),
  { require: () => [], mode: 'all', fallback: 'hide', dense: false },
);

const gate = usePermissionsGate(props.require, props.mode);
const missingLabel = computed(() => gate.missing.value.join(', '));
const showState = computed(() => props.fallback === 'state' && !gate.allowed.value);
</script>

<template>
  <slot v-if="gate.allowed.value" />
  <MgrState v-else-if="showState" variant="forbidden" :permission="missingLabel" :dense="dense" />
</template>
