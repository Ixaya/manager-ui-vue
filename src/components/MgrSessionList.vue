<script setup lang="ts">
import { computed } from 'vue';
import type { ManagerSession, RestError } from '../types';
import MgrBadge from './MgrBadge.vue';
import MgrButton from './MgrButton.vue';
import MgrState from './MgrState.vue';

defineOptions({ name: 'MgrSessionList' });

/**
 * The sessions the account has open, one row per device.
 *
 * Two rules come from the security side, not from the design side: the session
 * this browser is holding is never revocable from here (revoking it would log the
 * person out mid-action, and the honest way to do that is «Sign out»), and every
 * revocation says which device it is about before it is pressed.
 */
const props = withDefaults(
  defineProps<{
    sessions: ManagerSession[];
    /** Id of the session whose revocation is in flight. */
    revoking?: string | null;
    canRevoke?: boolean;
    state?: 'ready' | 'loading' | 'error' | 'forbidden' | 'empty';
    error?: RestError | null;
    /** Locale for the dates; defaults to the environment's. */
    locale?: string;
  }>(),
  { revoking: null, canRevoke: true, state: 'ready', error: null, locale: undefined },
);

const emit = defineEmits<{ revoke: [id: string]; 'state-action': [] }>();

const visibleState = computed(() => (props.state === 'ready' && props.sessions.length === 0 ? 'empty' : props.state));

const formatter = computed(
  () => new Intl.DateTimeFormat(props.locale, { dateStyle: 'medium', timeStyle: 'short' }),
);

function seen(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : formatter.value.format(date);
}
</script>

<template>
  <div class="mgr-sessions">
    <MgrState
      v-if="visibleState !== 'ready'"
      :variant="visibleState"
      :error="error"
      dense
      @action="emit('state-action')"
    />

    <ul v-else class="mgr-sessions__list">
      <li v-for="session in sessions" :key="session.id" class="mgr-sessions__row">
        <div class="mgr-sessions__where">
          <p class="mgr-sessions__device">
            {{ session.device }}
            <MgrBadge v-if="session.current" tone="info">This device</MgrBadge>
          </p>
          <p class="mgr-sessions__detail">
            <span v-if="session.browser">{{ session.browser }}</span>
            <span v-if="session.os" class="mgr-sessions__sep" aria-hidden="true">·</span>
            <span v-if="session.os">{{ session.os }}</span>
            <template v-if="session.ip">
              <span class="mgr-sessions__sep" aria-hidden="true">·</span>
              <span class="mgr-sessions__mono">{{ session.ip }}</span>
            </template>
            <template v-if="session.location">
              <span class="mgr-sessions__sep" aria-hidden="true">·</span>
              <span>{{ session.location }}</span>
            </template>
          </p>
        </div>

        <p class="mgr-sessions__seen">
          <time :datetime="session.lastSeen">Last active {{ seen(session.lastSeen) }}</time>
        </p>

        <div class="mgr-sessions__action">
          <MgrButton
            v-if="canRevoke && !session.current"
            variant="secondary"
            size="sm"
            :loading="revoking === session.id"
            :aria-label="`Revoke the session on ${session.device}`"
            @click="emit('revoke', session.id)"
          >
            Revoke
          </MgrButton>
          <span v-else-if="session.current" class="mgr-sessions__hint">Sign out to end this one</span>
          <span v-else class="mgr-sessions__hint">Read only</span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.mgr-sessions {
  min-width: 0;
  font-family: var(--mgr-font-family-sans);
}

.mgr-sessions__list {
  margin: 0;
  padding: 0;
  list-style: none;
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
  background-color: var(--mgr-color-surface-raised);
}

.mgr-sessions__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-8) var(--mgr-space-16);
  padding: var(--mgr-space-12) var(--mgr-space-16);
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.mgr-sessions__row:last-child {
  border-bottom: 0;
}

.mgr-sessions__where {
  flex: 1 1 16rem;
  min-width: 0;
}

.mgr-sessions__device {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-6);
  margin: 0;
  font-size: var(--mgr-font-size-md);
  font-weight: var(--mgr-font-weight-medium);
  color: var(--mgr-color-text-primary);
}

.mgr-sessions__detail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-4);
  margin: var(--mgr-space-2) 0 0;
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.mgr-sessions__sep {
  color: var(--mgr-color-text-disabled);
}

.mgr-sessions__mono {
  font-family: var(--mgr-font-family-mono);
}

.mgr-sessions__seen {
  flex: 0 0 auto;
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-secondary);
}

.mgr-sessions__action {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  margin-left: auto;
}

.mgr-sessions__hint {
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}
</style>
