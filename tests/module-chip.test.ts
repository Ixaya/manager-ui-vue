import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { MgrModuleCard, MgrModuleChip } from '../src';
import { moduleInitials } from '../src/lib/module-icon';
import type { ModuleManifest } from '../src';
import { axeViolations, cleanup } from './axe';

/**
 * The chip of a module: initials, icon, category, size — and the sanitiser, which
 * is the one part of this component that handles something it did not write.
 */

/** Two of the ten delivered icons, byte for byte. */
const PASSKEYS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="84" cy="124" r="32"/>
  <path d="M116 124h88"/>
  <path d="M172 124v40"/>
</svg>`;

const WIKI = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
  <g transform="translate(0 -4)">
    <path d="M128 76C112 60 88 56 60 60v128c28-4 52 0 68 16 16-16 40-20 68-16V60c-28-4-52 0-68 16Z"/>
    <path d="M128 76v128"/>
  </g>
</svg>`;

/** A hostile document: every one of the five things the sanitiser must drop. */
const HOSTILE = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 256 256" onload="window.__pwned = true">
  <script>window.__pwned = true;</script>
  <style>circle { fill: url(#x); }</style>
  <foreignObject width="10" height="10"><body xmlns="http://www.w3.org/1999/xhtml">hi</body></foreignObject>
  <a xlink:href="javascript:alert(1)"><circle cx="1" cy="1" r="1"/></a>
  <rect x="40" y="56" width="176" height="144" rx="20" style="fill:url(#y)" onclick="window.__pwned = true"/>
  <path d="M116 124h88" href="javascript:alert(1)"/>
</svg>`;

describe('MgrModuleChip — initials', () => {
  it('takes the initial of the two first segments, or two letters of one word', () => {
    expect(moduleInitials('content_wiki')).toBe('CW');
    expect(moduleInitials('passkeys')).toBe('PA');
    expect(moduleInitials('media')).toBe('ME');
    expect(moduleInitials('my-shop.orders')).toBe('MS');
    expect(moduleInitials('rbac')).toBe('RB');
  });

  it('renders them in the same box the icon would use', () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'passkeys', category: 'identity' } });
    expect(wrapper.text()).toBe('PA');
    expect(wrapper.find('svg').exists()).toBe(false);
    expect(wrapper.classes()).toContain('mgr-chip--md');
  });

  it('never leaves the box empty, even without a usable name', () => {
    expect(moduleInitials('')).toBe('?');
    expect(moduleInitials(undefined)).toBe('?');
  });
});

describe('MgrModuleChip — the icon', () => {
  it('inlines the SVG with currentColor, so the category paints the glyph', () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'passkeys', icon: PASSKEYS, category: 'identity' } });
    const svg = wrapper.find('svg');
    expect(svg.exists()).toBe(true);
    expect(svg.attributes('stroke')).toBe('currentColor');
    expect(svg.attributes('viewBox')).toBe('0 0 256 256');
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toBe('');
  });

  it('keeps a group and its transform', () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'wiki', icon: WIKI, category: 'content' } });
    expect(wrapper.findAll('g')).toHaveLength(1);
    expect(wrapper.find('g').attributes('transform')).toBe('translate(0 -4)');
    expect(wrapper.findAll('path')).toHaveLength(2);
  });

  it('falls back to the initials when the icon has nothing drawable', () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'wiki', icon: '<svg><script>window.__pwned = true;</script></svg>' } });
    expect(wrapper.find('svg').exists()).toBe(false);
    expect(wrapper.text()).toBe('WI');
  });

  it('does not throw on rubbish', () => {
    for (const icon of ['not an svg', '<svg>', '<div><svg/></div>', '']) {
      const wrapper = mount(MgrModuleChip, { props: { name: 'wiki', icon } });
      expect(wrapper.find('.mgr-chip').exists()).toBe(true);
      cleanup(wrapper);
    }
  });
});

describe('MgrModuleChip — the category', () => {
  it('paints the first known category and says so in data-category', () => {
    expect(mount(MgrModuleChip, { props: { name: 'wiki', category: 'content' } }).attributes('data-category')).toBe('content');
    expect(
      mount(MgrModuleChip, { props: { name: 'wiki', category: ['shipping', 'security'] } }).attributes('data-category'),
    ).toBe('security');
  });

  it('is unknown with no category, an unknown slug, or an empty list', () => {
    for (const category of [null, undefined, 'shipping', [], ['shipping', 'billing']]) {
      const wrapper = mount(MgrModuleChip, { props: { name: 'books', category } });
      expect(wrapper.attributes('data-category')).toBe('unknown');
      cleanup(wrapper);
    }
  });

  it('ignores case and stray spaces in the slug', () => {
    expect(mount(MgrModuleChip, { props: { name: 'wiki', category: ' Identity ' } }).attributes('data-category')).toBe('identity');
  });
});

describe('MgrModuleChip — the three sizes', () => {
  it('is md by default, and carries the size it was given', () => {
    expect(mount(MgrModuleChip, { props: { name: 'wiki' } }).classes()).toContain('mgr-chip--md');
    expect(mount(MgrModuleChip, { props: { name: 'wiki', size: 'lg' } }).classes()).toContain('mgr-chip--lg');
    expect(mount(MgrModuleChip, { props: { name: 'wiki', size: 'bare' } }).classes()).toContain('mgr-chip--bare');
  });
});

describe('MgrModuleChip — a decoration, not a control', () => {
  it('is hidden from assistive technology and cannot be focused or clicked', () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'wiki', icon: WIKI, category: 'content' } });
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('tabindex')).toBeUndefined();
    expect(wrapper.find('button').exists()).toBe(false);
    expect(wrapper.find('a').exists()).toBe(false);
  });

  it('has no axe violations', async () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'wiki', icon: WIKI, category: 'content' } });
    expect(await axeViolations({ wrapper })).toEqual([]);
    cleanup(wrapper);
  });
});

describe('MgrModuleChip — the sanitiser', () => {
  it('drops script, on*, href, style, foreignObject and anything not a shape', () => {
    const wrapper = mount(MgrModuleChip, { props: { name: 'passkeys', icon: HOSTILE, category: 'identity' } });
    const html = wrapper.html();

    // Nothing ran: DOMParser never executes, and the rebuilt markup keeps no handler.
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();

    // Nothing survived: not as an element, not as an attribute, not as text.
    expect(wrapper.find('script').exists()).toBe(false);
    expect(wrapper.find('style').exists()).toBe(false);
    expect(wrapper.find('foreignObject').exists()).toBe(false);
    expect(wrapper.find('a').exists()).toBe(false);
    expect(html).not.toMatch(/script|onload|onclick|javascript:|foreignObject|style=/i);

    // What is a shape stayed, and the ancestors of the dropped ones are gone.
    expect(wrapper.find('path').attributes('d')).toBe('M116 124h88');
    expect(wrapper.find('rect').attributes('rx')).toBe('20');
    expect(wrapper.find('rect').attributes('href')).toBeUndefined();
    cleanup(wrapper);
  });

  it('escapes attribute values instead of trusting them', () => {
    const wrapper = mount(MgrModuleChip, {
      props: { name: 'wiki', icon: '<svg viewBox="0 0 8 8"><path d="M0 0&quot; onload=&quot;window.__pwned = true"/></svg>' },
    });
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();
    expect(wrapper.find('path').attributes('onload')).toBeUndefined();
    cleanup(wrapper);
  });

  // A group only paints through its children. Once `<use>` is dropped — the
  // sprite pattern of any third-party icon — a container is not a glyph, and the
  // box must fall back to the initials instead of staying empty.
  it('falls back to the initials when only empty containers survive', () => {
    const boxes = [
      '<svg viewBox="0 0 256 256"><g></g></svg>',
      '<svg viewBox="0 0 256 256"><g><use href="#c"/></g></svg>',
      '<svg viewBox="0 0 256 256"><g><defs><circle id="c" cx="1" cy="1" r="1"/></defs><use href="#c"/></g></svg>',
      '<svg viewBox="0 0 256 256"><g><text>W</text></g></svg>',
      '<svg viewBox="0 0 256 256"><g><script>window.__pwned = true;</script></g></svg>',
    ];
    for (const icon of boxes) {
      const wrapper = mount(MgrModuleChip, { props: { name: 'wiki', icon, category: 'content' } });
      expect(wrapper.find('svg').exists()).toBe(false);
      expect(wrapper.text()).toBe('WI');
      cleanup(wrapper);
    }
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();
  });

  it('keeps a group that does hold a shape, one level down', () => {
    const wrapper = mount(MgrModuleChip, {
      props: { name: 'wiki', icon: '<svg viewBox="0 0 256 256"><g><g><path d="M0 0h8"/></g></g></svg>' },
    });
    expect(wrapper.find('svg').exists()).toBe(true);
    expect(wrapper.findAll('path')).toHaveLength(1);
    expect(wrapper.text()).toBe('');
    cleanup(wrapper);
  });
});

describe('MgrModuleCard — the chip in the card', () => {
  const base: ModuleManifest = {
    name: 'passkeys',
    contract: 1,
    title: 'Passkeys',
    description: 'WebAuthn credentials per person.',
    license: 'MIT',
    state: 'enabled',
    catalog: { icon: { path: 'assets/icon.svg', bytes: 257 }, categories: ['identity'] },
  };

  it('puts the chip before the title, on the same line', () => {
    const wrapper = mount(MgrModuleCard, { props: { module: base, icon: PASSKEYS } });
    const chip = wrapper.find('.mgr-chip');
    const title = wrapper.find('h3');

    expect(chip.exists()).toBe(true);
    expect(title.exists()).toBe(true);
    // Same row, chip first: both live in the flex line of `__id`, and the chip is
    // the previous element of the title's own column.
    expect(wrapper.find('.mgr-module__id > .mgr-chip').exists()).toBe(true);
    expect(title.element.closest('.mgr-module__names')?.previousElementSibling).toBe(chip.element);
    expect(chip.attributes('data-category')).toBe('identity');
    expect(wrapper.find('.mgr-module__id h3').text()).toBe('Passkeys');
  });

  it('shows the initials when the host has no icon text, in the same box', () => {
    const wrapper = mount(MgrModuleCard, { props: { module: base } });
    expect(wrapper.find('.mgr-chip svg').exists()).toBe(false);
    expect(wrapper.find('.mgr-chip').text()).toBe('PA');
  });

  it('stays unknown when the manifest declares no category', () => {
    const wrapper = mount(MgrModuleCard, {
      props: { module: { ...base, catalog: { icon: { path: 'assets/icon.svg' } } } },
    });
    expect(wrapper.find('.mgr-chip').attributes('data-category')).toBe('unknown');
  });
});
