import { computed, inject, type ComputedRef } from 'vue';

export interface FieldContext {
  /** Id of the control the label points at. */
  id: ComputedRef<string>;
  /** Space-separated ids of hint and error text, or undefined. */
  describedBy: ComputedRef<string | undefined>;
  invalid: ComputedRef<boolean>;
  required: ComputedRef<boolean>;
}

export const FIELD_KEY = Symbol('mgr-field');

/**
 * A control reads the field around it instead of repeating four props.
 * That is what makes validation part of the system: `MgrFormField` owns the
 * label, the hint, the error and the ids that tie them together, so no screen
 * can forget `aria-describedby` — the wiring is not the screen's job.
 */
export function useField(fallbackId: string) {
  const field = inject<FieldContext | null>(FIELD_KEY, null);

  return {
    present: computed(() => field !== null),
    id: computed(() => field?.id.value ?? fallbackId),
    describedBy: computed(() => field?.describedBy.value),
    invalid: computed(() => field?.invalid.value ?? false),
    required: computed(() => field?.required.value ?? false),
  };
}
