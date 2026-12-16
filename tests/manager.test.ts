import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import {
  MgrDataTable,
  MgrLoginForm,
  MgrModuleCard,
  MgrModuleSlot,
  MgrPermissionGate,
  MgrSessionList,
  MgrState,
  PERMISSIONS_KEY,
  type ModuleManifest,
  type ModuleRegistry,
  type RestError,
} from '../src';
import { axeViolations, cleanup } from './axe';

/**
 * The Manager components: one accessibility test each, plus the behaviour that
 * only exists because Manager exists — the registry, `can()`, the error envelope,
 * the list shape and the auth form.
 */

const REGISTRY: ModuleRegistry = {
  slots: {
    'admin.nav.secondary': [
      { id: 'b', module: 'billing', label: 'Invoices', order: 20 },
      { id: 'a', module: 'kyc', label: 'Cases', order: 10, badge: 4 },
      { id: 'c', module: 'kyc', label: 'Connectors' },
    ],
  },
};

const grantAll = { [PERMISSIONS_KEY]: { can: () => true } };
const grantNone = { [PERMISSIONS_KEY]: { can: () => false } };

const ROWS = [
  { id: 1, name: 'Ana Ruiz', role: 'Admin' },
  { id: 2, name: 'Luis Prado', role: 'Support' },
];

describe('MgrModuleSlot', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrModuleSlot, {
      props: { slot: 'admin.nav.secondary', registry: REGISTRY, label: 'Module navigation' },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('sorts by order and then by label', async () => {
    const wrapper = mount(MgrModuleSlot, { props: { slot: 'admin.nav.secondary', registry: REGISTRY } });
    expect(wrapper.findAll('.mgr-slot__link').map((link) => link.text())).toEqual(['Cases 4', 'Invoices', 'Connectors']);
  });

  it('renders nothing for an empty nav, and says so for an empty list', async () => {
    const nav = mount(MgrModuleSlot, { props: { slot: 'admin.content.aside', registry: REGISTRY } });
    expect(nav.find('nav').exists()).toBe(false);

    const list = mount(MgrModuleSlot, {
      props: { slot: 'admin.content.aside', registry: REGISTRY, variant: 'list', emptyText: 'Nothing here' },
    });
    expect(list.text()).toContain('Nothing here');
  });
});

describe('MgrPermissionGate', () => {
  it('has no axe violations when it shows its state', async () => {
    const wrapper = mount(MgrPermissionGate, {
      props: { require: 'users.edit', fallback: 'state' },
      slots: { default: 'Secret' },
      global: { provide: grantNone },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('fails closed when nothing provided can()', () => {
    const wrapper = mount(MgrPermissionGate, { props: { require: 'users.edit' }, slots: { default: 'Secret' } });
    expect(wrapper.text()).toBe('');
  });

  it('hides, or names the permission when asked for a state', () => {
    const hidden = mount(MgrPermissionGate, { props: { require: 'users.edit' }, slots: { default: 'Secret' }, global: { provide: grantNone } });
    expect(hidden.text()).toBe('');

    const named = mount(MgrPermissionGate, {
      props: { require: 'users.edit', fallback: 'state' },
      slots: { default: 'Secret' },
      global: { provide: grantNone },
    });
    expect(named.text()).toContain('You do not have access');
    expect(named.text()).toContain('users.edit');

    const allowed = mount(MgrPermissionGate, { props: { require: 'users.edit' }, slots: { default: 'Secret' }, global: { provide: grantAll } });
    expect(allowed.text()).toBe('Secret');
  });

  it('any-mode passes when one permission is held', () => {
    const wrapper = mount(MgrPermissionGate, {
      props: { require: ['a', 'b'], mode: 'any' },
      slots: { default: 'Secret' },
      global: { provide: { [PERMISSIONS_KEY]: { can: (permission: string) => permission === 'b' } } },
    });
    expect(wrapper.text()).toBe('Secret');
  });
});

describe('MgrState', () => {
  const disclosed: RestError = {
    status: 0,
    message: 'The report engine did not answer in time.',
    httpStatus: 504,
    error: { class: 'MGR_GatewayTimeout' },
  };
  const suppressed: RestError = { status: 0, message: 'An unexpected error occurred.', httpStatus: 500 };

  it('has no axe violations with a disclosed error', async () => {
    const wrapper = mount(MgrState, { props: { variant: 'error', error: disclosed } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('renders the envelope: sentence first, diagnostics once', () => {
    const wrapper = mount(MgrState, { props: { variant: 'error', error: disclosed } });
    expect(wrapper.text()).toContain('The report engine did not answer in time.');
    expect(wrapper.text()).toContain('MGR_GatewayTimeout');
    expect(wrapper.text()).toContain('HTTP 504');
    expect(wrapper.attributes('role')).toBe('alert');
  });

  it('renders a suppressed 5xx as a sentence with no body diagnostics', () => {
    const wrapper = mount(MgrState, { props: { variant: 'error', error: suppressed } });
    expect(wrapper.text()).toContain('An unexpected error occurred.');
    // The status line is public — production suppression hides the body, not the class.
    expect(wrapper.text()).toContain('HTTP 500');
    expect(wrapper.text()).not.toContain('MGR_');
    expect(wrapper.text()).not.toContain('[object Object]');
  });

  it('names the missing permission in the forbidden state', () => {
    const wrapper = mount(MgrState, { props: { variant: 'forbidden', permission: 'users.edit' } });
    expect(wrapper.text()).toContain('users.edit');
    expect(wrapper.text()).not.toContain('Nothing here yet');
  });

  it('can suppress its own action button', () => {
    const withAction = mount(MgrState, { props: { variant: 'error' } });
    expect(withAction.find('button').exists()).toBe(true);
    const without = mount(MgrState, { props: { variant: 'error', showAction: false } });
    expect(without.find('button').exists()).toBe(false);
  });
});

describe('MgrDataTable', () => {
  it('has no axe violations', async () => {
    const wrapper = mount(MgrDataTable, {
      props: {
        result: { data: ROWS, total: 6, filtered: 2 },
        columns: [{ key: 'name', label: 'Name', sortable: true }],
        label: 'Users',
        noun: 'users',
      },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('says how many it is showing when the search narrowed the set', async () => {
    const wrapper = mount(MgrDataTable, {
      props: {
        result: { data: ROWS, total: 6, filtered: 2 },
        columns: [{ key: 'name', label: 'Name' }],
        label: 'Users',
        noun: 'users',
        search: 'ana',
      },
    });
    expect(wrapper.find('[role="status"]').text()).toBe('Showing 2 of 6 users matching “ana”');
  });

  it('passes the total down, so paging is the server’s', async () => {
    const wrapper = mount(MgrDataTable, {
      props: { result: { data: ROWS, total: 428 }, columns: [{ key: 'name', label: 'Name' }], label: 'Users' },
    });
    expect(wrapper.find('.mgr-pagination__count').text()).toContain('428');
    await wrapper.find('[aria-label="Next page"]').trigger('click');
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2]);
  });
});

describe('MgrModuleCard', () => {
  const base: ModuleManifest = {
    name: 'billing',
    contract: 1,
    title: 'Billing',
    description: 'Invoices and dunning.',
    license: 'MIT',
    state: 'enabled',
  };

  it('has no axe violations, including an invalid module', async () => {
    const wrapper = mount(MgrModuleCard, {
      props: { module: { ...base, state: 'invalid', stateDetail: 'Declares manager ^2.4 and this instalment runs 2.5.2.' } },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('shows the registry state and why a module is invalid', () => {
    const wrapper = mount(MgrModuleCard, {
      props: { module: { ...base, state: 'invalid', stateDetail: 'Declares manager ^2.4.' } },
    });
    expect(wrapper.text()).toContain('invalid');
    expect(wrapper.text()).toContain('Declares manager ^2.4.');
  });

  it('says it is read only instead of offering a control that will 403', () => {
    const wrapper = mount(MgrModuleCard, { props: { module: base } });
    expect(wrapper.text()).toContain('Read only');
    expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['Open']);
  });

  it('emits the opposite state when the toggle is pressed', async () => {
    const wrapper = mount(MgrModuleCard, { props: { module: base, canManage: true } });
    const toggle = wrapper.findAll('button')[1];
    expect(toggle?.text()).toBe('Disable');
    await toggle?.trigger('click');
    expect(wrapper.emitted('toggle')?.[0]).toEqual(['billing', false]);
  });
});

describe('MgrSessionList', () => {
  const sessions = [
    { id: 's-1', device: 'MacBook Pro', browser: 'Safari 19', lastSeen: '2026-12-16T09:12:00Z', current: true },
    { id: 's-2', device: 'iPhone 17', browser: 'Safari 19', lastSeen: '2026-12-15T21:40:00Z' },
  ];

  it('has no axe violations', async () => {
    const wrapper = mount(MgrSessionList, { props: { sessions } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('never offers to revoke the session holding this browser', () => {
    const wrapper = mount(MgrSessionList, { props: { sessions } });
    expect(wrapper.findAll('button')).toHaveLength(1);
    expect(wrapper.findAll('button')[0]?.attributes('aria-label')).toContain('iPhone 17');
    expect(wrapper.text()).toContain('Sign out to end this one');
  });

  it('asks for a revocation with the id, and shows it in flight', async () => {
    const busy = mount(MgrSessionList, { props: { sessions, revoking: 's-2' } });
    const button = busy.findAll('button')[0];
    expect(button?.attributes('aria-busy')).toBe('true');
    cleanup(busy);

    const idle = mount(MgrSessionList, { props: { sessions } });
    await idle.findAll('button')[0]?.trigger('click');
    expect(idle.emitted('revoke')?.[0]).toEqual(['s-2']);
    cleanup(idle);
  });

  it('says the list is empty instead of rendering a blank card', () => {
    const wrapper = mount(MgrSessionList, { props: { sessions: [] } });
    expect(wrapper.text()).toContain('Nothing here yet');
  });
});

describe('MgrLoginForm', () => {
  it('has no axe violations, with an error and the alternatives', async () => {
    const wrapper = mount(MgrLoginForm, {
      props: {
        error: { status: 0, message: 'That email and password do not match an active account.', httpStatus: 401 },
        passkeyEnabled: true,
        ssoProviders: [{ id: 'google', label: 'Google' }],
      },
    });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });

  it('validates before emitting and names what is missing', async () => {
    const wrapper = mount(MgrLoginForm, { attachTo: document.body });
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('submit')).toBeUndefined();
    expect(wrapper.text()).toContain('Enter the email address you use for Manager.');
    expect(wrapper.text()).toContain('Enter your password.');
    cleanup(wrapper);
  });

  it('emits a trimmed email and the remember flag', async () => {
    const wrapper = mount(MgrLoginForm, { attachTo: document.body });
    const [email, password] = wrapper.findAll('input');
    await email!.setValue('  ana@example.com ');
    await password!.setValue('correct horse');
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('submit')?.[0]).toEqual([{ email: 'ana@example.com', password: 'correct horse', remember: true }]);
    cleanup(wrapper);
  });

  it('renders the 401 as it arrived and never claims success', async () => {
    const wrapper = mount(MgrLoginForm, {
      props: { error: { status: 0, message: 'That email and password do not match an active account.', httpStatus: 401 } },
    });
    expect(wrapper.text()).toContain('That email and password do not match an active account.');
    expect(wrapper.text()).toContain('HTTP 401');
    expect(wrapper.text()).not.toMatch(/welcome|success|signed in successfully/i);
  });

  it('does not render a passkey or SSO button the host did not declare', () => {
    const wrapper = mount(MgrLoginForm);
    const labels = wrapper.findAll('button').map((button) => button.text());
    expect(labels).toEqual(['Sign in']);
  });
});
