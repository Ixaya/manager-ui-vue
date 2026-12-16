import type { InjectionKey, Ref } from 'vue';

export interface RadioGroupContext {
  name: Ref<string>;
  value: Ref<string | number | null | undefined>;
  invalid: Ref<boolean>;
  describedBy: Ref<string | undefined>;
  select: (value: string | number) => void;
}

export const RADIO_GROUP_KEY: InjectionKey<RadioGroupContext> = Symbol('mgr-radio-group');
