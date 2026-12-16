/**
 * jsdom is not a browser: a few things have to exist before a component can be
 * mounted for an accessibility check.
 */
import { config } from '@vue/test-utils';

// Leaving a dialog animates in the browser; jsdom never fires transitionend, so
// a stubbed transition makes `v-if="false"` remove the panel immediately and the
// tests assert on the state rather than on the animation.
config.global.stubs = { transition: true };

if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

// Not implemented in jsdom; the combobox uses it to keep the active option in view.
Element.prototype.scrollIntoView = () => {};

// axe asks a canvas for pixels in a couple of rules; jsdom has no 2d context.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;

// jsdom ships no CSS object, and the combobox builds a selector with CSS.escape.
if (!(globalThis as { CSS?: { escape?: (value: string) => string } }).CSS?.escape) {
  (globalThis as unknown as { CSS: { escape: (value: string) => string } }).CSS = {
    escape: (value: string) => String(value).replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`),
  };
}
