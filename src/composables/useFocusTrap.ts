import { onBeforeUnmount, watch, type Ref } from 'vue';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Keeps keyboard focus inside a floating panel while it is open, and gives it
 * back to whatever opened it when it closes.
 *
 * Why a composable and not a per-component hack: the modal, the drawer and the
 * menu all need the same three promises (focus enters, Tab cannot leave, focus
 * returns), and `aria-modal` alone does not keep Tab inside.
 */
export function useFocusTrap(container: Ref<HTMLElement | null>, active: Ref<boolean>) {
  let returnTo: HTMLElement | null = null;
  let previousOverflow = '';

  /**
   * Visible enough to receive focus. `offsetParent` is not used: it is always
   * null in jsdom and unreliable inside fixed-position panels.
   */
  const isVisible = (element: HTMLElement): boolean => {
    if (element.hidden) return false;
    if (typeof getComputedStyle !== 'function') return true;
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  };

  const focusable = (): HTMLElement[] =>
    Array.from(container.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(isVisible);

  function lockScroll(lock: boolean) {
    if (typeof document === 'undefined') return;
    if (lock) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = previousOverflow;
    }
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !active.value) return;
    const items = focusable();
    if (items.length === 0) {
      event.preventDefault();
      container.value?.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement as HTMLElement | null;
    if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && (current === first || !container.value?.contains(current))) {
      event.preventDefault();
      last.focus();
    }
  }

  watch(
    active,
    (isActive) => {
      if (isActive) {
        returnTo = document.activeElement as HTMLElement | null;
        lockScroll(true);
        // Focus the panel, not the first control inside it. In a destructive
        // dialog the first control is usually "close", and a person who pressed
        // Enter to open it must not land on the thing that cancels their work.
        // The panel carries the title, so its name is announced first.
        container.value?.focus();
        document.addEventListener('keydown', onKeydown, true);
      } else {
        document.removeEventListener('keydown', onKeydown, true);
        lockScroll(false);
        if (returnTo && document.contains(returnTo)) returnTo.focus();
        returnTo = null;
      }
    },
    // After the DOM update: the panel has to exist before it can take focus.
    { flush: 'post' },
  );

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown, true);
    lockScroll(false);
  });
}
