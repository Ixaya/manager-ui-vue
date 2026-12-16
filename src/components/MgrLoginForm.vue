<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { RestError } from '../types';
import MgrButton from './MgrButton.vue';
import MgrCheckbox from './MgrCheckbox.vue';
import MgrFormField from './MgrFormField.vue';
import MgrInput from './MgrInput.vue';
import MgrState from './MgrState.vue';

defineOptions({ name: 'MgrLoginForm' });

/**
 * The way into Manager.
 *
 * It posts to `/auth/api/login` through the host: the component collects the
 * credentials and emits them, and never keeps them. On failure the REST envelope
 * is rendered as it arrived — an invalid password is a 401 with a sentence, not a
 * red banner that says «something went wrong». It never shows a success state:
 * the answer to a good password is a redirect, and a form that says «Welcome!»
 * before the session exists is telling a story.
 *
 * Passkey and SSO are rendered only when the host says they exist. A disabled
 * button for a feature nobody has is a promise the product cannot keep.
 */
const props = withDefaults(
  defineProps<{
    title?: string;
    submitLabel?: string;
    loading?: boolean;
    /** The envelope from a failed attempt, straight from the API. */
    error?: RestError | null;
    /** A line for the top of the form: a sign-out notice, an expired session. */
    notice?: string;
    ssoProviders?: { id: string; label: string }[];
    passkeyEnabled?: boolean;
    rememberLabel?: string;
  }>(),
  {
    title: 'Sign in',
    submitLabel: 'Sign in',
    loading: false,
    error: null,
    notice: '',
    ssoProviders: () => [],
    passkeyEnabled: false,
    rememberLabel: 'Keep me signed in on this device',
  },
);

const emit = defineEmits<{
  submit: [{ email: string; password: string; remember: boolean }];
  sso: [id: string];
  passkey: [];
}>();

const form = reactive({ email: '', password: '', remember: true });
const errors = reactive<{ email: string | null; password: string | null }>({ email: null, password: null });
const attempted = ref(false);

const hasAlternatives = computed(() => props.passkeyEnabled || props.ssoProviders.length > 0);

function validate(): boolean {
  errors.email =
    form.email.trim() === ''
      ? 'Enter the email address you use for Manager.'
      : !form.email.includes('@')
        ? 'That address has no @: check it and try again.'
        : null;
  errors.password = form.password === '' ? 'Enter your password.' : null;
  return errors.email === null && errors.password === null;
}

function onSubmit() {
  attempted.value = true;
  if (!validate()) return;
  emit('submit', { email: form.email.trim(), password: form.password, remember: form.remember });
}
</script>

<template>
  <div class="mgr-login">
    <h2 class="mgr-login__title">{{ title }}</h2>
    <p v-if="notice" class="mgr-login__notice">{{ notice }}</p>

    <MgrState v-if="error" variant="error" :error="error" dense :show-action="false" class="mgr-login__error" />

    <form class="mgr-login__form" novalidate @submit.prevent="onSubmit">
      <MgrFormField label="Email" :error="attempted ? errors.email : null">
        <MgrInput
          v-model="form.email"
          type="email"
          name="email"
          autocomplete="username"
          inputmode="email"
          placeholder="you@example.com"
        />
      </MgrFormField>

      <MgrFormField label="Password" :error="attempted ? errors.password : null">
        <MgrInput
          v-model="form.password"
          type="password"
          name="password"
          autocomplete="current-password"
          placeholder="Your password"
        />
      </MgrFormField>

      <MgrCheckbox v-model="form.remember">{{ rememberLabel }}</MgrCheckbox>

      <MgrButton type="submit" block :loading="loading">{{ loading ? 'Signing in' : submitLabel }}</MgrButton>
    </form>

    <div v-if="hasAlternatives" class="mgr-login__alternatives">
      <p class="mgr-login__or">or</p>
      <MgrButton
        v-if="passkeyEnabled"
        variant="secondary"
        block
        type="button"
        :disabled="loading"
        @click="emit('passkey')"
      >
        Use a passkey
      </MgrButton>
      <MgrButton
        v-for="provider in ssoProviders"
        :key="provider.id"
        variant="secondary"
        block
        type="button"
        :disabled="loading"
        @click="emit('sso', provider.id)"
      >
        Continue with {{ provider.label }}
      </MgrButton>
    </div>

    <p class="mgr-login__legal">
      Manager never shows your password back and never stores it in the page. Sessions end from the account's
      security page, one device at a time.
    </p>
  </div>
</template>

<style scoped>
.mgr-login {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-16);
  width: 100%;
  max-width: 24rem;
  padding: var(--mgr-space-24);
  font-family: var(--mgr-font-family-sans);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-lg);
}

.mgr-login__title {
  margin: 0;
  font-size: var(--mgr-font-size-2xl);
  font-weight: var(--mgr-font-weight-semibold);
  letter-spacing: var(--mgr-tracking-tight);
  line-height: var(--mgr-line-height-tight);
  color: var(--mgr-color-text-primary);
}

.mgr-login__notice {
  margin: 0;
  padding: var(--mgr-space-8) var(--mgr-space-12);
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-snug);
  color: var(--mgr-color-status-info-ink);
  background-color: var(--mgr-color-status-info-surface);
  border-radius: var(--mgr-radius-sm);
}

.mgr-login__error {
  padding: 0;
  max-width: none;
}

.mgr-login__form {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-16);
}

.mgr-login__alternatives {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-8);
}

.mgr-login__or {
  position: relative;
  margin: 0;
  text-align: center;
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.mgr-login__legal {
  margin: 0;
  font-size: var(--mgr-font-size-xs);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}
</style>
