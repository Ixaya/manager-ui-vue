import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { axeViolations, cleanup } from './axe';
import {
  MgrBadge,
  MgrBreadcrumbs,
  MgrButton,
  MgrCard,
  MgrCheckbox,
  MgrCombobox,
  MgrDrawer,
  MgrFormField,
  MgrInput,
  MgrMenu,
  MgrModal,
  MgrPagination,
  MgrRadio,
  MgrRadioGroup,
  MgrSelect,
  MgrSpinner,
  MgrState,
  MgrTable,
  MgrTabs,
  MgrTextarea,
  MgrUpload,
} from '../src';

/**
 * One test per component, each mounting the component in a state where its
 * markup matters — the open listbox, the open dialog, the filled table — and
 * running axe over the result.
 */
const COLUMNS = [
  { key: 'name', label: 'Customer', sortable: true },
  { key: 'total', label: 'Total', numeric: true, align: 'end' as const },
];

const ROWS = [
  { id: 1, name: 'Alkimia', total: 1200 },
  { id: 2, name: 'Ridivi', total: 980 },
];

describe('MgrBadge', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrBadge, { props: { tone: 'success', dot: true }, slots: { default: 'Paid' } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrBreadcrumbs', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrBreadcrumbs, {
      props: { items: [{ label: 'Customers', href: '/customers' }, { label: 'Alkimia' }] },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrButton', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrButton, { props: { variant: 'primary' }, slots: { default: 'Save changes' } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrCard', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrCard, {
      props: { title: 'Invoices', subtitle: 'May 2026' },
      slots: { default: 'Nothing outstanding.', footer: 'Updated 4 minutes ago' },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrCheckbox', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrCheckbox, { props: { modelValue: false }, slots: { default: 'Send a copy to the customer' } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrCombobox', () => {
  it('has no axe violations, open with its listbox', async () => {
    const wrapper = mount(MgrCombobox, {
      props: {
        options: [
          { value: 1, label: 'Alkimia', hint: 'alkimia.mx' },
          { value: 2, label: 'Ridivi' },
        ],
        placeholder: 'Find a customer',
      },
      attachTo: document.body,
    });
    await wrapper.find('input').trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.find('[role="listbox"]').exists()).toBe(true);
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrDrawer', () => {
  it('has no axe violations, open', async () => {
    const wrapper = mount(MgrDrawer, {
      props: { modelValue: true, title: 'Filters', description: 'Applied to the current list' },
      slots: { default: 'No filters applied.', footer: 'Clear all' },
      attachTo: document.body,
    });
    expect(await axeViolations({ wrapper, scope: document.body })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrFormField', () => {
  it('has no axe violations with a hint and an error', async () => {
    const wrapper = mount(
      {
        components: { MgrFormField, MgrInput },
        data: () => ({ value: 'not-an-email' }),
        template: `<MgrFormField label="Email" hint="We only use it for invoices." error="Enter an address with an @.">
          <MgrInput v-model="value" type="email" />
        </MgrFormField>`,
      },
      { attachTo: document.body },
    );
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrInput', () => {
  it('has no axe violations with a prefix and a hint', async () => {
    const wrapper = mount(
      {
        components: { MgrInput, MgrFormField },
        data: () => ({ value: '1200' }),
        template: `<MgrFormField label="Amount" hint="In Mexican pesos.">
          <MgrInput v-model="value" numeric prefix="$" />
        </MgrFormField>`,
      },
      { attachTo: document.body },
    );
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrMenu', () => {
  it('has no axe violations, open', async () => {
    const wrapper = mount(MgrMenu, {
      props: {
        label: 'Actions',
        items: [
          { id: 'edit', label: 'Edit' },
          { id: 'duplicate', label: 'Duplicate', separatorBefore: true },
          { id: 'delete', label: 'Delete', danger: true },
        ],
      },
      attachTo: document.body,
    });
    await wrapper.find('button').trigger('click');
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrModal', () => {
  it('has no axe violations, open', async () => {
    const wrapper = mount(MgrModal, {
      props: { modelValue: true, title: 'Delete customer', description: 'This cannot be undone.' },
      slots: { default: 'Alkimia and its invoices will be removed.', footer: 'Cancel' },
      attachTo: document.body,
    });
    expect(await axeViolations({ wrapper, scope: document.body })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrPagination', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrPagination, { props: { page: 3, pageSize: 25, total: 428 } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrRadioGroup', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(
      {
        components: { MgrRadioGroup, MgrRadio },
        data: () => ({ choice: 'monthly' }),
        template: `<MgrRadioGroup v-model="choice" legend="Billing period" hint="Change it whenever you like.">
          <MgrRadio value="monthly">Monthly</MgrRadio>
          <MgrRadio value="yearly">Yearly</MgrRadio>
        </MgrRadioGroup>`,
      },
      { attachTo: document.body },
    );
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrRadio', () => {
  it('has no axe violations inside its group', async () => {
    const wrapper = mount(
      {
        components: { MgrRadioGroup, MgrRadio },
        data: () => ({ choice: 'a' }),
        template: `<MgrRadioGroup v-model="choice" legend="Plan"><MgrRadio value="a">Start</MgrRadio><MgrRadio value="b">Grow</MgrRadio></MgrRadioGroup>`,
      },
      { attachTo: document.body },
    );
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrSelect', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(
      {
        components: { MgrSelect, MgrFormField },
        data: () => ({ value: null as string | null }),
        template: `<MgrFormField label="Currency"><MgrSelect v-model="value" placeholder="Choose one">
          <option value="mxn">MXN</option><option value="eur">EUR</option>
        </MgrSelect></MgrFormField>`,
      },
      { attachTo: document.body },
    );
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrSpinner', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrSpinner, { props: { label: 'Loading customers' } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrState', () => {
  it('has no axe violations in its four variants', async () => {
    for (const variant of ['empty', 'loading', 'error', 'forbidden'] as const) {
      const wrapper = mount(MgrState, { props: { variant } });
      expect(await axeViolations({ wrapper }), variant).toEqual([]);
      cleanup(wrapper);
    }
  });
});

describe('MgrTable', () => {
  it('has no axe violations with sortable headers and rows', async () => {
    const wrapper = mount(MgrTable, {
      props: { columns: COLUMNS, rows: ROWS, label: 'Customers', sort: { key: 'name', direction: 'asc' } },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrTabs', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrTabs, {
      props: { modelValue: 'overview', label: 'Customer sections', tabs: [{ id: 'overview', label: 'Overview' }, { id: 'invoices', label: 'Invoices', badge: 4 }] },
      slots: { default: 'Customer summary.' },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrTextarea', () => {
  it('has no axe violations with a counter', async () => {
    const wrapper = mount(
      {
        components: { MgrFormField, MgrTextarea },
        data: () => ({ value: 'Please call before 10.' }),
        template: `<MgrFormField label="Note" hint="Visible to the customer."><MgrTextarea v-model="value" :maxlength="280" /></MgrFormField>`,
      },
      { attachTo: document.body },
    );
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrUpload', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrUpload, { props: { accept: 'image/png,.pdf', hint: 'PNG or PDF, up to 10 MB each' } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});
