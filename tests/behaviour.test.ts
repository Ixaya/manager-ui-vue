import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import {
  MgrCheckbox,
  MgrCombobox,
  MgrFormField,
  MgrInput,
  MgrMenu,
  MgrModal,
  MgrPagination,
  MgrSelect,
  MgrState,
  MgrTable,
  MgrTabs,
  MgrUpload,
} from '../src';
import { cleanup } from './axe';

/**
 * Behaviour that the accessibility tests cannot see: sorting, paging, filtering,
 * keyboard paths, focus return, and the copy of the four states.
 */
const COLUMNS = [
  { key: 'name', label: 'Customer', sortable: true },
  { key: 'total', label: 'Total', numeric: true, align: 'end' as const },
];

const ROWS = [
  { id: 1, name: 'Ridivi', total: 980 },
  { id: 2, name: 'Alkimia', total: 1200 },
  { id: 3, name: 'Citygas', total: 410 },
];

describe('MgrTable', () => {
  it('sorts client-side and reports the direction on the header', async () => {
    const wrapper = mount(MgrTable, {
      props: { columns: COLUMNS, rows: ROWS, sort: null },
    });
    const sortButton = wrapper.findAll('button.mgr-table__sort')[0];
    await sortButton.trigger('click');
    expect(wrapper.emitted('update:sort')?.[0]).toEqual([{ key: 'name', direction: 'asc' }]);

    await wrapper.setProps({ sort: { key: 'name', direction: 'asc' } });
    expect(wrapper.findAll('tbody tr').map((row) => row.findAll('td')[0].text())).toEqual(['Alkimia', 'Citygas', 'Ridivi']);
    expect(wrapper.find('th[aria-sort="ascending"]').exists()).toBe(true);

    await wrapper.setProps({ sort: { key: 'name', direction: 'desc' } });
    expect(wrapper.findAll('tbody tr').map((row) => row.findAll('td')[0].text())).toEqual(['Ridivi', 'Citygas', 'Alkimia']);
  });

  it('pages what it was given when total is omitted', async () => {
    const wrapper = mount(MgrTable, {
      props: { columns: COLUMNS, rows: ROWS, page: 2, pageSize: 1 },
    });
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.findAll('tbody tr')[0].text()).toContain('Alkimia');
    expect(wrapper.find('.mgr-pagination__page--current').text()).toBe('2');
  });

  it('asks instead of guessing when total is set', async () => {
    const wrapper = mount(MgrTable, {
      props: { columns: COLUMNS, rows: [ROWS[0]!], total: 428, page: 1, pageSize: 25 },
    });
    // One row arrives from the server: the table shows one row and 428 in the footer.
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.find('.mgr-pagination__count').text()).toContain('428');
    await wrapper.find('[aria-label="Next page"]').trigger('click');
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2]);
  });

  it('walks rows with the arrow keys and activates with Enter', async () => {
    const wrapper = mount(MgrTable, { props: { columns: COLUMNS, rows: ROWS }, attachTo: document.body });
    const rows = wrapper.findAll('tbody tr');
    (rows[0]!.element as HTMLElement).focus();
    await rows[0]!.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows[1]!.element);
    await rows[1]!.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('activate')?.[0]).toEqual([ROWS[1]]);
    cleanup(wrapper);
  });

  it('shows the four states in the body, not in a toast', async () => {
    const wrapper = mount(MgrTable, { props: { columns: COLUMNS, rows: [], state: 'error' } });
    expect(wrapper.find('[role="alert"]').text()).toContain('This did not load');
    await wrapper.find('.mgr-table__state button').trigger('click');
    expect(wrapper.emitted('state-action')).toHaveLength(1);
  });
});

describe('MgrCombobox', () => {
  const options = [
    { value: 1, label: 'Alkimia' },
    { value: 2, label: 'Citygas' },
    { value: 3, label: 'Ridivi', disabled: true },
  ];

  it('filters as you type and selects with the keyboard', async () => {
    const wrapper = mount(MgrCombobox, { props: { options }, attachTo: document.body });
    const input = wrapper.find('input');
    expect(input.attributes('aria-expanded')).toBe('false');

    await input.trigger('mousedown');
    expect(input.attributes('aria-expanded')).toBe('true');
    expect(wrapper.findAll('[role="option"]')).toHaveLength(3);

    await input.setValue('cit');
    await nextTick();
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1);

    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2]);
    expect(wrapper.find('input').attributes('aria-expanded')).toBe('false');
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Citygas');
    cleanup(wrapper);
  });

  it('skips disabled options and closes on Escape', async () => {
    const wrapper = mount(MgrCombobox, { props: { options }, attachTo: document.body });
    const input = wrapper.find('input');
    await input.trigger('mousedown');
    await input.trigger('keydown', { key: 'End' });
    // Ridivi is disabled: End lands on the last enabled option, Citygas.
    expect(input.attributes('aria-activedescendant')).toContain('option-1');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2]);

    await input.trigger('mousedown');
    await input.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);
    cleanup(wrapper);
  });
});

describe('MgrTabs', () => {
  it('moves with the arrow keys and announces the selected tab', async () => {
    const wrapper = mount(MgrTabs, {
      props: {
        modelValue: 'a',
        tabs: [{ id: 'a', label: 'Overview' }, { id: 'b', label: 'Invoices' }, { id: 'c', label: 'Notes', disabled: true }],
      },
      slots: { default: 'Panel' },
      attachTo: document.body,
    });
    const tabs = wrapper.findAll('[role="tab"]');
    (tabs[0]!.element as HTMLElement).focus();
    await tabs[0]!.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b']);
    await wrapper.setProps({ modelValue: 'b' });
    expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toContain('Invoices');
    expect(wrapper.find('[role="tabpanel"]').attributes('aria-labelledby')).toContain('tab-b');
    cleanup(wrapper);
  });
});

describe('MgrModal', () => {
  it('moves focus into the dialog, closes on Escape and gives focus back', async () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open';
    document.body.append(trigger);
    trigger.focus();

    const wrapper = mount(MgrModal, {
      props: { modelValue: false, title: 'Delete customer' },
      slots: { default: 'Body', footer: '<button id="confirm">Delete</button>' },
      attachTo: document.body,
    });
    await wrapper.setProps({ modelValue: true });
    await nextTick();

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    // The panel takes focus, so the dialog's name is announced before any control.
    expect(document.activeElement).toBe(dialog);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);

    await wrapper.setProps({ modelValue: false });
    await nextTick();
    expect(document.activeElement).toBe(trigger);

    cleanup(wrapper);
    trigger.remove();
  });

  it('keeps Tab inside the dialog', async () => {
    const wrapper = mount(MgrModal, {
      props: { modelValue: true, title: 'Rename' },
      slots: { default: '<input id="first" /><input id="last" />' },
      attachTo: document.body,
    });
    await nextTick();
    const last = document.getElementById('last') as HTMLInputElement;
    last.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    // Tab from the last focusable wraps to the first one inside the panel.
    expect(document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);
    cleanup(wrapper);
  });
});

describe('MgrMenu', () => {
  it('opens with the keyboard, closes on Escape and returns focus', async () => {
    const wrapper = mount(MgrMenu, {
      props: { label: 'Actions', items: [{ id: 'edit', label: 'Edit' }, { id: 'delete', label: 'Delete', danger: true }] },
      attachTo: document.body,
    });
    const trigger = wrapper.find('button');
    await trigger.trigger('keydown', { key: 'ArrowDown' });
    await nextTick();
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);
    expect(document.activeElement?.textContent?.trim()).toBe('Edit');

    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    expect(document.activeElement).toBe(trigger.element);
    cleanup(wrapper);
  });
});

describe('MgrFormField', () => {
  it('wires the label, the hint and the error to the control', async () => {
    const wrapper = mount(
      {
        components: { MgrFormField, MgrInput },
        data: () => ({ value: '' }),
        template: `<MgrFormField label="Email" hint="For invoices only." error="Enter an address with an @." required>
          <MgrInput v-model="value" type="email" />
        </MgrFormField>`,
      },
      { attachTo: document.body },
    );
    const input = wrapper.find('input');
    const label = wrapper.find('label');
    expect(label.attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');

    const describedBy = input.attributes('aria-describedby')?.split(' ') ?? [];
    expect(describedBy).toHaveLength(2);
    for (const id of describedBy) expect(document.getElementById(id)).not.toBeNull();
    cleanup(wrapper);
  });
});

describe('MgrCheckbox and MgrSelect', () => {
  it('checkbox exposes its state to the input, not to a div', async () => {
    const wrapper = mount(MgrCheckbox, { props: { modelValue: false }, slots: { default: 'Copy me' } });
    const input = wrapper.find('input[type="checkbox"]');
    expect((input.element as HTMLInputElement).checked).toBe(false);
    await input.setValue(true);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true]);
  });

  it('select is a native select, so the platform picker is available', async () => {
    const wrapper = mount(MgrSelect, { props: { modelValue: null, placeholder: 'Choose' }, slots: { default: '<option value="a">A</option>' } });
    expect(wrapper.find('select').exists()).toBe(true);
    expect(wrapper.find('select option[disabled]').text()).toBe('Choose');
  });
});

describe('MgrPagination', () => {
  it('marks the current page and announces the range', async () => {
    const wrapper = mount(MgrPagination, { props: { page: 5, pageSize: 25, total: 428 } });
    expect(wrapper.find('[aria-current="page"]').text()).toBe('5');
    expect(wrapper.find('.mgr-pagination__count').text()).toContain('101–125 of 428 rows');
    await wrapper.find('[aria-label="Page 6"]').trigger('click');
    expect(wrapper.emitted('update:page')?.[0]).toEqual([6]);
  });

  it('gives each table its own landmark name', async () => {
    const wrapper = mount(MgrTable, {
      props: { columns: COLUMNS, rows: ROWS, label: 'Invoices' },
    });
    expect(wrapper.find('.mgr-pagination').attributes('aria-label')).toBe('Pagination for Invoices');
  });
});

describe('MgrState', () => {
  it('says what happened in each of the four states', () => {
    const expectations = [
      ['empty', 'Nothing here yet'],
      ['loading', 'Loading'],
      ['error', 'This did not load'],
      ['forbidden', 'You do not have access'],
    ] as const;
    for (const [variant, copy] of expectations) {
      const wrapper = mount(MgrState, { props: { variant } });
      expect(wrapper.text()).toContain(copy);
      expect(wrapper.text()).not.toMatch(/error 500|Oops/i);
      wrapper.unmount();
    }
  });

  it('marks the error state as an alert and the loading state as a status', () => {
    expect(mount(MgrState, { props: { variant: 'error' } }).attributes('role')).toBe('alert');
    expect(mount(MgrState, { props: { variant: 'loading' } }).attributes('role')).toBe('status');
  });
});

describe('MgrUpload', () => {
  it('takes its id from the surrounding field, so the label points at it', async () => {
    const wrapper = mount(
      {
        components: { MgrFormField, MgrUpload },
        template: `<MgrFormField label="Contract"><MgrUpload accept=".pdf" /></MgrFormField>`,
      },
      { attachTo: document.body },
    );
    const input = wrapper.find('input[type="file"]');
    const label = wrapper.find('label');
    expect(label.attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('aria-label')).toBeUndefined();
    cleanup(wrapper);
  });

  it('names the files it rejects instead of dropping them', async () => {
    const wrapper = mount(MgrUpload, { props: { maxSizeMb: 1 } });
    const big = new File(['x'.repeat(2 * 1024 * 1024)], 'scan.pdf', { type: 'application/pdf' });
    const small = new File(['x'], 'ok.pdf', { type: 'application/pdf' });
    const input = wrapper.find('input[type="file"]');
    Object.defineProperty(input.element, 'files', { value: [big, small], configurable: true });
    await input.trigger('change');

    expect(wrapper.emitted('change')?.[0]?.[0]).toHaveLength(1);
    expect(wrapper.find('[role="alert"]').text()).toContain('scan.pdf');
    expect(wrapper.find('[role="alert"]').text()).toContain('Larger than 1 MB');
    expect(wrapper.text()).toContain('ok.pdf');
  });
});
