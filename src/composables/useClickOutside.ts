import { onBeforeUnmount, watch, type Ref } from 'vue';

/**
 * Calls `handler` when a pointer press lands outside `root` and outside
 * `exclude` (normally the trigger, which has its own toggle behaviour).
 * Used by the menu and the combobox so a click anywhere else closes them.
 */
export function useClickOutside(
  root: Ref<HTMLElement | null>,
  active: Ref<boolean>,
  handler: () => void,
  exclude?: Ref<HTMLElement | null>,
) {
  function onPointerDown(event: Event) {
    const target = event.target as Node | null;
    if (!target) return;
    if (root.value?.contains(target)) return;
    if (exclude?.value?.contains(target)) return;
    handler();
  }

  watch(
    active,
    (isActive) => {
      if (typeof document === 'undefined') return;
      if (isActive) document.addEventListener('pointerdown', onPointerDown, true);
      else document.removeEventListener('pointerdown', onPointerDown, true);
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    if (typeof document === 'undefined') return;
    document.removeEventListener('pointerdown', onPointerDown, true);
  });
}
