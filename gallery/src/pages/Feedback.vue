<script setup lang="ts">
import { MgrBadge, MgrButton, MgrSpinner } from '@ixaya/manager-ui-vue';
import Demo from '../components/Demo.vue';
</script>

<template>
  <Demo
    id="spinner"
    detail="The four states live in MgrState, on the Manager page, because they render the REST error envelope. Here are the motion and the status atoms."
  >
    <div class="row">
      <MgrSpinner size="sm" label="Loading invoices" />
      <MgrSpinner size="md" label="Loading invoices" />
      <MgrSpinner size="lg" label="Loading invoices" />
      <MgrButton :loading="true">Saving</MgrButton>
    </div>
    <p class="hint">
      Each ring carries its own words for assistive technology; inside a button the label is not repeated, because the
      button already announces that it is busy. With reduced motion on, the ring holds still and the words carry the
      state.
    </p>
  </Demo>

  <Demo id="badge">
    <div class="row">
      <MgrBadge>Draft</MgrBadge>
      <MgrBadge tone="success" dot>Paid</MgrBadge>
      <MgrBadge tone="warning" dot>Pending</MgrBadge>
      <MgrBadge tone="danger" dot>Overdue</MgrBadge>
      <MgrBadge tone="info">Scheduled</MgrBadge>
    </div>
    <p class="hint">
      The dot repeats what the colour says, and the word repeats what both say. A status that only works in colour is
      not a status.
    </p>
  </Demo>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-12);
}

.hint {
  margin: 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}
</style>
