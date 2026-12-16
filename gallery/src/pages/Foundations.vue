<script setup lang="ts">
import { computed } from 'vue';
import { tokens } from '@ixaya/manager-design-tokens';
import Demo from '../components/Demo.vue';

/** Flattens `{ text: { primary: '#11161b' } }` into `['text.primary', '#11161b']`. */
function flatten(value: Record<string, unknown>, trail: string[] = []): [string, string][] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'string' ? [[[...trail, key].join('.'), child] as [string, string]] : flatten(child as Record<string, unknown>, [...trail, key]),
  );
}

const roles = flatten(tokens.color.light as unknown as Record<string, unknown>);
const darkRoles = Object.fromEntries(flatten(tokens.color.dark as unknown as Record<string, unknown>));

const light = Object.fromEntries(roles);
const cssName = (path: string) => `--mgr-color-${path.replace(/\./g, '-')}`;

/** The same WCAG 2.x formula the token build gate uses, run on the values that ship. */
function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((offset) => parseInt(clean.slice(offset, offset + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(foreground: string, background: string): number {
  const [a, b] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

const pairs = computed(() =>
  tokens.contrast.map((pair) => {
    const fgLight = light[pair.fg];
    const bgLight = light[pair.bg];
    const fgDark = darkRoles[pair.fg];
    const bgDark = darkRoles[pair.bg];
    return {
      ...pair,
      light: ratio(fgLight, bgLight),
      dark: ratio(fgDark, bgDark),
    };
  }),
);

const failing = computed(() => pairs.value.filter((pair) => pair.light < pair.min || pair.dark < pair.min).length);

const typeScale = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const;
const spaces = ['2', '4', '6', '8', '12', '16', '20', '24', '32', '40', '48', '64'] as const;
const radii = ['none', 'sm', 'md', 'lg', 'pill'] as const;
const shadows = ['xs', 'sm', 'md', 'lg'] as const;
const durations = ['fast', 'base', 'slow'] as const;
const breakpoints = Object.entries(tokens.breakpoint);
</script>

<template>
  <Demo id="colour" detail="Two modes, one token file: the swatches below read the token itself, so switching the theme changes what they paint.">
    <div class="roles">
      <div class="roles__head">
        <span class="roles__cell">Role</span>
        <span class="roles__cell">Light</span>
        <span class="roles__cell">Dark</span>
      </div>
      <div v-for="[path] in roles" :key="path" class="roles__row">
        <code class="roles__name">{{ path }}</code>
        <span class="roles__pair">
          <span class="roles__chip" data-theme="light" :style="{ backgroundColor: `var(${cssName(path)})` }" />
          <code class="roles__hex">{{ light[path] }}</code>
        </span>
        <span class="roles__pair">
          <span class="roles__chip" data-theme="dark" :style="{ backgroundColor: `var(${cssName(path)})` }" />
          <code class="roles__hex">{{ darkRoles[path] }}</code>
        </span>
      </div>
    </div>

    <div class="callout">
      <p class="callout__line">
        <strong>{{ pairs.length }} pairs measured</strong> in both modes:
        {{ failing === 0 ? 'all at or above AA' : `${failing} below AA` }}. The same list runs in
        <code>packages/design-tokens/scripts/check-contrast.mjs</code> and stops the build when one fails.
      </p>
      <p class="callout__line">
        The numbers below are measured in this browser, from the tokens this page was built with — not copied into the page.
      </p>
    </div>

    <div class="scroll-x" tabindex="0" role="region" aria-label="Contrast pairs of every token, scrollable">
    <table class="pairs">
      <caption class="pairs__caption">Contrast of every declared pair</caption>
      <thead>
        <tr>
          <th scope="col">Foreground on background</th>
          <th scope="col" class="pairs__num">Light</th>
          <th scope="col" class="pairs__num">Dark</th>
          <th scope="col" class="pairs__num">Minimum</th>
          <th scope="col">Use</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="pair in pairs" :key="`${pair.fg}-${pair.bg}-${pair.min}`">
          <th scope="row" class="pairs__pair">
            <code>{{ pair.fg }}</code> on <code>{{ pair.bg }}</code>
          </th>
          <td class="pairs__num" :class="{ 'pairs__fail': pair.light < pair.min }">{{ pair.light.toFixed(2) }}:1</td>
          <td class="pairs__num" :class="{ 'pairs__fail': pair.dark < pair.min }">{{ pair.dark.toFixed(2) }}:1</td>
          <td class="pairs__num">{{ pair.min }}:1</td>
          <td class="pairs__note">{{ pair.note ?? '' }}</td>
        </tr>
      </tbody>
    </table>
    </div>
  </Demo>

  <Demo id="type">
    <div class="stack">
      <div v-for="size in typeScale" :key="size" class="type-row">
        <code class="type-row__token">--mgr-font-size-{{ size }}</code>
        <span class="type-row__value">{{ tokens.typography.size[size] }}</span>
        <span class="type-row__sample" :style="{ fontSize: `var(--mgr-font-size-${size})` }">
          Invoices for May 2026 — {{ size }}
        </span>
      </div>
    </div>
    <div class="two-col">
      <div class="panel">
        <p class="panel__title">Tabular digits</p>
        <p class="panel__body tabular">1,204.00<br />1,204.00<br />98.45</p>
        <p class="panel__note">Anything that is a number is set with <code>tabular-nums</code>, so digits line up down a column.</p>
      </div>
      <div class="panel">
        <p class="panel__title">System sans</p>
        <p class="panel__body">
          The UI uses the operating system's own sans. It renders crisply at 13–14 px, costs nothing to download, and
          makes the product feel native on every platform. A host that has its own brand face can override
          <code>--mgr-font-family-sans</code> without touching a component.
        </p>
      </div>
    </div>
  </Demo>

  <Demo id="space">
    <div class="stack">
      <p class="label">Space (name = pixels on the 4 px grid)</p>
      <div v-for="space in spaces" :key="space" class="space-row">
        <code class="space-row__token">--mgr-space-{{ space }}</code>
        <span class="space-row__bar" :style="{ width: `var(--mgr-space-${space})` }" />
      </div>
    </div>
    <div class="two-col">
      <div class="panel">
        <p class="panel__title">Radius</p>
        <div class="radii">
          <div v-for="radius in radii" :key="radius" class="radii__item">
            <span class="radii__box" :style="{ borderRadius: `var(--mgr-radius-${radius})` }" />
            <code>{{ radius }}</code>
          </div>
        </div>
      </div>
      <div class="panel">
        <p class="panel__title">Elevation</p>
        <div class="shadows">
          <div v-for="shadow in shadows" :key="shadow" class="shadows__item" :style="{ boxShadow: `var(--mgr-shadow-${shadow})` }">
            <code>{{ shadow }}</code>
          </div>
        </div>
        <p class="panel__note">
          Three of the four are only for things that float: menu, modal, drawer. A card is a section with a hairline,
          not a sheet of paper hovering over the page.
        </p>
      </div>
    </div>
  </Demo>

  <Demo id="motion">
    <div class="stack">
      <div v-for="duration in durations" :key="duration" class="motion-row">
        <code class="motion-row__token">--mgr-duration-{{ duration }}</code>
        <span class="motion-row__value">{{ tokens.motion.duration[duration] }}</span>
        <span class="motion-row__track">
          <span class="motion-row__dot" :style="{ transitionDuration: `var(--mgr-duration-${duration})` }" />
        </span>
      </div>
    </div>
    <div class="callout">
      <p class="callout__line">
        Hover the tracks above. With <strong>reduced motion</strong> on, the token file turns every duration down to
        1 ms in one block — the components never ask.
      </p>
      <p class="callout__line">
        Breakpoints: {{ breakpoints.map(([name, value]) => `${name} ${value}`).join(' · ') }}. They are also exported
        as <code>--mgr-breakpoint-*</code> for JavaScript, because a custom property cannot be used inside a media
        query — the honest limit of tokenising breakpoints.
      </p>
    </div>
  </Demo>
</template>

<style scoped>
.roles {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-1);
}

.roles__head,
.roles__row {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--mgr-space-8);
  align-items: center;
  padding: var(--mgr-space-2) 0;
}

.roles__head {
  font-size: var(--mgr-font-size-xs);
  font-weight: var(--mgr-font-weight-semibold);
  color: var(--mgr-color-text-tertiary);
}

.roles__row {
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.roles__name,
.roles__hex {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-secondary);
}

.roles__pair {
  display: inline-flex;
  align-items: center;
  gap: var(--mgr-space-6);
}

.roles__chip {
  display: inline-block;
  width: var(--mgr-space-24);
  height: var(--mgr-space-16);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-sm);
}

.callout {
  padding: var(--mgr-space-12) var(--mgr-space-16);
  background-color: var(--mgr-color-accent-subtle);
  border-left: var(--mgr-size-focus-ring) solid var(--mgr-color-accent-base);
  border-radius: var(--mgr-radius-sm);
}

.callout__line {
  margin: 0 0 var(--mgr-space-4);
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-accent-on-subtle);
}

.callout__line:last-child {
  margin-bottom: 0;
}

.callout code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
}

.scroll-x {
  max-width: 100%;
  overflow-x: auto;
}

.scroll-x:focus-visible {
  outline: var(--mgr-size-focus-ring) solid var(--mgr-color-border-focus);
  outline-offset: var(--mgr-size-focus-offset);
}

.pairs {
  width: 100%;
  min-width: 34rem;
  border-collapse: collapse;
  font-size: var(--mgr-font-size-sm);
}

.pairs__caption {
  text-align: start;
  padding-bottom: var(--mgr-space-6);
  font-weight: var(--mgr-font-weight-semibold);
  color: var(--mgr-color-text-primary);
}

.pairs th,
.pairs td {
  padding: var(--mgr-space-6) var(--mgr-space-8);
  text-align: start;
  vertical-align: top;
  border-bottom: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  color: var(--mgr-color-text-secondary);
}

.pairs thead th {
  color: var(--mgr-color-text-primary);
  border-bottom-color: var(--mgr-color-border-strong);
}

.pairs__pair code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-primary);
}

.pairs__num {
  text-align: end;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.pairs__fail {
  color: var(--mgr-color-status-danger-ink);
  font-weight: var(--mgr-font-weight-semibold);
}

.pairs__note {
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-6);
}

.label {
  margin: 0 0 var(--mgr-space-4);
  font-size: var(--mgr-font-size-xs);
  font-weight: var(--mgr-font-weight-semibold);
  color: var(--mgr-color-text-tertiary);
}

.type-row,
.space-row,
.motion-row {
  display: grid;
  grid-template-columns: minmax(0, 15ch) minmax(0, 8ch) minmax(0, 1fr);
  gap: var(--mgr-space-12);
  align-items: baseline;
  padding: var(--mgr-space-4) 0;
  border-top: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
}

.type-row__token,
.space-row__token,
.motion-row__token {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-secondary);
}

.type-row__value,
.motion-row__value {
  font-size: var(--mgr-font-size-xs);
  font-variant-numeric: tabular-nums;
  color: var(--mgr-color-text-tertiary);
}

.type-row__sample {
  color: var(--mgr-color-text-primary);
  line-height: var(--mgr-line-height-tight);
}

.space-row__bar {
  display: block;
  height: var(--mgr-space-8);
  background-color: var(--mgr-color-accent-base);
  border-radius: var(--mgr-radius-sm);
}

.motion-row__track {
  position: relative;
  display: block;
  height: var(--mgr-space-12);
  background-color: var(--mgr-color-surface-sunken);
  border-radius: var(--mgr-radius-pill);
}

.motion-row__dot {
  position: absolute;
  top: var(--mgr-space-2);
  left: var(--mgr-space-2);
  width: var(--mgr-space-8);
  height: var(--mgr-space-8);
  background-color: var(--mgr-color-accent-base);
  border-radius: var(--mgr-radius-pill);
  transition-property: transform;
  transition-timing-function: var(--mgr-easing-standard);
}

.motion-row__track:hover .motion-row__dot {
  transform: translateX(calc(100% + var(--mgr-space-32)));
}

.two-col {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--mgr-space-16);
}

.panel {
  padding: var(--mgr-space-12) var(--mgr-space-16);
  background-color: var(--mgr-color-surface-raised);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-md);
}

.panel__title {
  margin: 0 0 var(--mgr-space-8);
  font-size: var(--mgr-font-size-sm);
  font-weight: var(--mgr-font-weight-semibold);
  color: var(--mgr-color-text-primary);
}

.panel__body {
  margin: 0;
  font-size: var(--mgr-font-size-md);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}

.panel__body code,
.panel__note code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
}

.tabular {
  font-variant-numeric: tabular-nums;
}

.panel__note {
  margin: var(--mgr-space-8) 0 0;
  font-size: var(--mgr-font-size-xs);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-tertiary);
}

.radii,
.shadows {
  display: flex;
  flex-wrap: wrap;
  gap: var(--mgr-space-8);
}

.radii__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--mgr-space-4);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-tertiary);
}

.radii__box {
  display: block;
  width: var(--mgr-space-40);
  height: var(--mgr-space-40);
  background-color: var(--mgr-color-surface-sunken);
  border: var(--mgr-size-border) solid var(--mgr-color-border-strong);
}

.shadows__item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--mgr-space-48);
  height: var(--mgr-space-40);
  font-size: var(--mgr-font-size-xs);
  color: var(--mgr-color-text-secondary);
  background-color: var(--mgr-color-surface-raised);
  border-radius: var(--mgr-radius-sm);
}
</style>
