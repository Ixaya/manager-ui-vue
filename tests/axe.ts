import axe from 'axe-core';
import type { VueWrapper } from '@vue/test-utils';

/**
 * One accessibility check per component, run with axe-core.
 *
 * What is disabled, and why — the honest list:
 *   - color-contrast: jsdom has no layout or paint, so axe reports "incomplete"
 *     for every pair. Contrast is not skipped: it is measured on the token file
 *     by @ixaya/manager-design-tokens' build gate (29 pairs × 2 modes) and again on the
 *     built gallery in the browser. Doing it here would be theatre.
 *   - Document-level rules (region, landmark-one-main, page-has-heading-one,
 *     html-has-lang, document-title): a component mounted alone is not a page,
 *     and demanding a landmark inside a button would teach the wrong lesson.
 */
const DISABLED = {
  'color-contrast': { enabled: false },
  region: { enabled: false },
  'landmark-one-main': { enabled: false },
  'page-has-heading-one': { enabled: false },
  'html-has-lang': { enabled: false },
  'document-title': { enabled: false },
  'landmark-unique': { enabled: false },
  bypass: { enabled: false },
};

export interface AxeTarget {
  wrapper: VueWrapper;
  /** Where the markup actually lives: teleported dialogs land on <body>. */
  scope?: HTMLElement;
}

export async function axeViolations({ wrapper, scope }: AxeTarget) {
  const target = (scope ?? wrapper.element) as HTMLElement;
  // axe only analyses markup that is in the document; a component mounted
  // detached is attached for the length of the check and removed afterwards.
  const detached = !document.body.contains(target);
  if (detached) document.body.appendChild(target);
  try {
    const results = await axe.run(target, { rules: DISABLED });
    return results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => node.target.join(' ')),
    }));
  } finally {
    if (detached) target.remove();
  }
}

/** Actions that leave the document as it was found, so tests do not leak state. */
export function cleanup(wrapper?: VueWrapper) {
  wrapper?.unmount();
  document.body.innerHTML = '';
}
