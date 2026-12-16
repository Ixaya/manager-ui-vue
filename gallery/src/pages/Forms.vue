<script setup lang="ts">
import { ref } from 'vue';
import {
  MgrButton,
  MgrCheckbox,
  MgrCombobox,
  MgrFormField,
  MgrInput,
  MgrRadio,
  MgrRadioGroup,
  MgrSelect,
  MgrTextarea,
  MgrUpload,
  type ComboboxOption,
} from '@ixaya/manager-ui-vue';
import Demo from '../components/Demo.vue';

const form = ref({
  company: '',
  email: '',
  country: null as string | null,
  owner: null as number | null,
  amount: '',
  plan: 'monthly',
  notify: true,
  note: '',
});

const errors = ref<Record<string, string | null>>({ company: null, email: null, amount: null });
const submitted = ref(false);
const saving = ref(false);

function validate(): boolean {
  errors.value.company = form.value.company.trim() === '' ? 'Enter the customer name as it appears on the invoice.' : null;
  errors.value.email =
    form.value.email !== '' && !form.value.email.includes('@')
      ? 'Enter an address with an @: the invoice goes here.'
      : form.value.email === ''
        ? 'A billing address is required.'
        : null;
  errors.value.amount = form.value.amount === '' ? 'Enter the amount, or write 0 for a trial.' : null;
  return !errors.value.company && !errors.value.email && !errors.value.amount;
}

async function save() {
  submitted.value = true;
  if (!validate()) return;
  saving.value = true;
  await new Promise((resolve) => setTimeout(resolve, 900));
  saving.value = false;
}

const owners: ComboboxOption[] = [
  { value: 1, label: 'Atlas Logistics', hint: 'atlas.example' },
  { value: 2, label: 'Beltrán & Co.', hint: 'beltran.example' },
  { value: 3, label: 'Cobalt Studio' },
  { value: 4, label: 'Delta Foods', disabled: true },
  { value: 5, label: 'Farol Energy' },
];

const files = ref<string[]>([]);
</script>

<template>
  <Demo id="button">
    <div class="row">
      <MgrButton variant="primary">Save changes</MgrButton>
      <MgrButton variant="secondary">Export</MgrButton>
      <MgrButton variant="ghost">Cancel</MgrButton>
      <MgrButton variant="danger">Delete customer</MgrButton>
    </div>

    <div class="row">
      <MgrButton size="sm">Small</MgrButton>
      <MgrButton size="md">Medium</MgrButton>
      <MgrButton size="lg">Large</MgrButton>
    </div>

    <div class="row">
      <MgrButton :loading="true">Saving</MgrButton>
      <MgrButton :disabled="true">Disabled</MgrButton>
      <MgrButton variant="secondary" icon-only aria-label="Edit customer">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
          <path d="M3 13h2.5L13 5.5 10.5 3 3 10.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
        </svg>
      </MgrButton>
    </div>

    <div class="row row--form">
      <MgrButton variant="primary" block>Save and close</MgrButton>
    </div>
  </Demo>

  <Demo id="form-field" detail="This form is the pattern: each field owns its label, hint and error, and the error only appears after someone tries to save.">
    <form class="form" novalidate @submit.prevent="save">
      <div class="form__grid">
        <MgrFormField label="Customer name" required :error="errors.company" hint="As it appears on the invoice.">
          <MgrInput v-model="form.company" placeholder="Beltrán & Co." />
        </MgrFormField>

        <MgrFormField label="Billing address" required :error="errors.email" hint="Only used for invoices.">
          <MgrInput v-model="form.email" type="email" placeholder="billing@example.com" />
        </MgrFormField>

        <MgrFormField label="Country" hint="Decides the tax rules.">
          <MgrSelect v-model="form.country" placeholder="Choose one">
            <option value="mx">Mexico</option>
            <option value="us">United States</option>
            <option value="es">Spain</option>
          </MgrSelect>
        </MgrFormField>

        <MgrFormField label="Account owner" hint="Who answers when they call.">
          <MgrCombobox v-model="form.owner" :options="owners" placeholder="Start typing a name" results-noun="customers" />
        </MgrFormField>

        <MgrFormField label="Monthly amount" :error="errors.amount" hint="In Mexican pesos.">
          <MgrInput v-model="form.amount" numeric prefix="$" placeholder="0.00" />
        </MgrFormField>

        <MgrFormField label="Contract" hint="PDF, up to 5 MB.">
          <MgrUpload
            accept=".pdf,application/pdf"
            :max-size-mb="5"
            @change="files = [...files, ...$event.map((file) => file.name)]"
          />
        </MgrFormField>
      </div>

      <MgrRadioGroup v-model="form.plan" legend="Billing period" hint="Change it whenever you like.">
        <MgrRadio value="monthly">Monthly</MgrRadio>
        <MgrRadio value="yearly">Yearly, two months free</MgrRadio>
      </MgrRadioGroup>

      <MgrCheckbox v-model="form.notify">
        Send the customer a copy of every invoice
      </MgrCheckbox>

      <MgrFormField label="Internal note">
        <MgrTextarea v-model="form.note" :maxlength="280" :rows="3" placeholder="Anything the next person needs to know." />
      </MgrFormField>

      <div class="form__actions">
        <p v-if="submitted && !saving && Object.values(errors).every((value) => value === null)" class="form__ok" role="status">
          Customer saved.
        </p>
        <p v-else-if="submitted && !saving" class="form__bad" role="alert">
          {{ Object.values(errors).filter(Boolean).length }} field(s) need attention.
        </p>
        <MgrButton variant="ghost" type="button">Cancel</MgrButton>
        <MgrButton type="submit" :loading="saving">{{ saving ? 'Saving' : 'Save customer' }}</MgrButton>
      </div>
    </form>
  </Demo>

  <Demo id="input">
    <div class="grid-2">
      <MgrFormField label="Default">
        <MgrInput placeholder="Type here" />
      </MgrFormField>
      <MgrFormField label="With a prefix">
        <MgrInput numeric prefix="$" placeholder="0.00" />
      </MgrFormField>
      <MgrFormField label="With a suffix">
        <MgrInput suffix="days" placeholder="30" />
      </MgrFormField>
      <MgrFormField label="Read only" hint="Comes from the contract.">
        <MgrInput model-value="ATL-9042" readonly />
      </MgrFormField>
      <MgrFormField label="Disabled">
        <MgrInput disabled placeholder="Not editable" />
      </MgrFormField>
      <MgrFormField label="Invalid" error="This does not look like a domain.">
        <MgrInput model-value="atlas" />
      </MgrFormField>
    </div>
  </Demo>

  <Demo id="textarea">
    <div class="grid-2">
      <MgrFormField label="Default">
        <MgrTextarea model-value="Please call before 10." :rows="3" />
      </MgrFormField>
      <MgrFormField label="With a limit">
        <MgrTextarea model-value="Short note." :maxlength="120" :rows="3" />
      </MgrFormField>
    </div>
  </Demo>

  <Demo id="select">
    <div class="grid-2">
      <MgrFormField label="With a placeholder">
        <MgrSelect placeholder="Choose a country">
          <option value="mx">Mexico</option>
          <option value="us">United States</option>
          <option value="es">Spain</option>
        </MgrSelect>
      </MgrFormField>
      <MgrFormField label="Disabled">
        <MgrSelect disabled>
          <option>Only one option</option>
        </MgrSelect>
      </MgrFormField>
    </div>
  </Demo>

  <Demo id="combobox">
    <div class="grid-2">
      <MgrFormField label="Searchable list" hint="Type to filter. Disabled options are skipped by the keyboard.">
        <MgrCombobox :options="owners" placeholder="Find a customer" results-noun="customers" />
      </MgrFormField>
      <MgrFormField label="Empty result" hint="What you get when nothing matches.">
        <MgrCombobox :options="[]" placeholder="Find a customer" empty-text="No customer matches that name" />
      </MgrFormField>
    </div>
  </Demo>

  <Demo id="checkbox">
    <div class="stack">
      <MgrCheckbox :model-value="true">Send a copy to the customer</MgrCheckbox>
      <MgrCheckbox :model-value="false">Include the invoice as an attachment</MgrCheckbox>
      <MgrCheckbox :model-value="false" :indeterminate="true">Some invoices selected</MgrCheckbox>
      <MgrCheckbox :model-value="true" disabled>Disabled, and checked</MgrCheckbox>
    </div>
  </Demo>

  <Demo id="radio">
    <div class="grid-2">
      <MgrRadioGroup model-value="monthly" legend="Billing period" hint="Change it whenever you like.">
        <MgrRadio value="monthly">Monthly</MgrRadio>
        <MgrRadio value="yearly">Yearly, two months free</MgrRadio>
      </MgrRadioGroup>
      <MgrRadioGroup model-value="card" legend="Payment method" error="This card expired in April.">
        <MgrRadio value="card">Card ending 4242</MgrRadio>
        <MgrRadio value="transfer">Bank transfer</MgrRadio>
      </MgrRadioGroup>
    </div>
  </Demo>

  <Demo id="upload">
    <div class="grid-2">
      <MgrUpload accept="image/png,.pdf" :max-size-mb="5" hint="PNG or PDF, up to 5 MB each" />
      <MgrUpload accept=".csv" multiple hint="CSV files, several at a time" />
    </div>
  </Demo>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mgr-space-8);
}

.row--form {
  max-width: 22rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-16);
  padding: var(--mgr-space-16);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}

.form__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: var(--mgr-space-16);
}

.form__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--mgr-space-8);
  padding-top: var(--mgr-space-12);
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.form__ok,
.form__bad {
  margin: 0 auto 0 0;
  font-size: var(--mgr-font-size-sm);
  font-weight: var(--mgr-font-weight-medium);
}

.form__ok {
  color: var(--mgr-color-status-success-ink);
}

.form__bad {
  color: var(--mgr-color-status-danger-ink);
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: var(--mgr-space-16);
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-8);
}
</style>
