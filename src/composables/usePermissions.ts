import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue';

export interface PermissionsContext {
  /** The framework's `can()`: does this person hold this permission? */
  can: (permission: string) => boolean;
}

export const PERMISSIONS_KEY: InjectionKey<PermissionsContext> = Symbol('mgr-permissions');

/**
 * Register `can()` once, at the root of the admin, and every `MgrPermissionGate`
 * below it reads from there. A gate never invents its own answer and a screen
 * never passes the permission list down by hand.
 */
export function providePermissions(context: PermissionsContext): void {
  provide(PERMISSIONS_KEY, context);
}

export interface GateResult {
  /** `can()` was found; without it a gate cannot say yes. */
  wired: boolean;
  allowed: ComputedRef<boolean>;
  missing: ComputedRef<string[]>;
}

/**
 * Fail closed: when nothing provided `can()`, the gate hides its content instead
 * of assuming permission. Showing a control because the wiring was missing is how
 * a 403 becomes a mystery.
 */
export function usePermissionsGate(require_: string | string[], mode: 'all' | 'any' = 'all'): GateResult {
  const context = inject<PermissionsContext | null>(PERMISSIONS_KEY, null);
  const wanted = computed(() => (Array.isArray(require_) ? require_ : [require_]).filter(Boolean));

  const allowed = computed(() => {
    if (!context) return false;
    if (wanted.value.length === 0) return true;
    const results = wanted.value.map((permission) => context.can(permission));
    return mode === 'any' ? results.some(Boolean) : results.every(Boolean);
  });

  const missing = computed(() => {
    if (!context) return wanted.value;
    return wanted.value.filter((permission) => !context.can(permission));
  });

  return { wired: context !== null, allowed, missing };
}
