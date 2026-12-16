# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-16

First release. `@ixaya/manager-ui-vue` is the Vue 3 implementation of the Ixaya Manager design
language: 27 components in two layers, the states every screen has, and a build that refuses to
ship a colour that is not a token.

### Added

- **Twenty components of substrate** — the atoms and furniture a Manager screen is assembled from:
  `MgrButton`, `MgrInput`, `MgrTextarea`, `MgrSelect`, `MgrCombobox`, `MgrCheckbox`, `MgrRadio`,
  `MgrRadioGroup`, `MgrFormField`, `MgrTable`, `MgrPagination`, `MgrTabs`, `MgrMenu`,
  `MgrBreadcrumbs`, `MgrCard`, `MgrBadge`, `MgrModal`, `MgrDrawer`, `MgrSpinner`, `MgrUpload`.
- **Seven components of the Manager layer**, which encode the concepts that only exist in Manager:
  - `MgrState` — the four states of a screen (`empty`, `loading`, `error`, `forbidden`) with copy
    that says what happened and what a person can do about it, so no page writes its own.
  - The **REST error envelope** renderer inside `MgrState`: `status`, `message`, `httpStatus` and
    the diagnostics block (`error.heading`, `error.class`, `error.errno`, …). A suppressed 5xx that
    arrives with no diagnostics still reads as a sentence instead of a blank panel.
  - `MgrModuleSlot` — mounts what the active modules declare for a named slot
    (`admin.nav.secondary`, `admin.content.top`, …) from the modules registry; the template never
    knows which module drew it.
  - `MgrPermissionGate` — the framework's `can()`, provided once at the root. Fails closed: with no
    permissions context wired, no content is rendered.
  - `MgrDataTable` — the list response shape `{ data, total, filtered }`, server-side paging, and a
    header that says how many rows the current search left visible.
  - `MgrModuleCard` — what the registry says about a module: `enabled`, `disabled` with the reason,
    `invalid` with the reason, `unchecked`.
  - `MgrSessionList` and `MgrLoginForm` — open sessions with revocation (the session holding the
    current browser is never revocable from the list), and login with a 401 rendered as the sentence
    the server wrote.
- **Two stylesheets, both required and deliberately separate:** `@ixaya/manager-design-tokens/css`
  (colour, type, space, motion) and `@ixaya/manager-ui-vue/css` (the components). A host that
  already loads or themes the tokens does not receive a second copy of the variables.
- **Three ways to consume it:** the default plugin (`app.use(ManagerUi)`), named imports
  (`import { MgrTable, MgrBadge } from '@ixaya/manager-ui-vue'`), and per-component subpaths
  (`@ixaya/manager-ui-vue/components/*`), so a screen that needs a table does not ship a combobox.
- **Types for consumers:** `dist/types/index.d.ts` plus per-component declarations, and the public
  types exported from the package root (`RestError`, `ManagerListResponse`, `TableColumn`,
  `StateVariant`, `ModuleState`, …), checked in `strict` mode.
- **Dark mode from the token, never from a per-component hack:** `<html data-theme="dark">`, or the
  attribute on any element to theme one region; with no attribute the OS preference decides.
- **The gallery**, the whole library in one page: every variant, both themes selectable with
  `?theme=light|dark`, a full module screen assembled from the components, the measured contrast
  pairs, and a generated prop table per component — `npm run gallery`.
- **Accessibility as a build property, not a convention:** axe tests in green for 21 components
  (`tests/a11y.test.ts`, with the combobox, drawer, menu and modal asserted in their open state), a
  visible 2 px focus ring on every control, keyboard paths that are tested rather than assumed
  (arrow keys and Home/End over table rows, `aria-sort` on sortable headers, the ARIA combobox
  pattern with an announced active option, dialogs that trap focus, close on Escape and return it,
  a menu that wraps and gives focus back to its trigger), and `prefers-reduced-motion` handled once
  in the token file, where every duration drops to 1 ms. `npm run test` runs 69 tests: 21
  accessibility, 20 behaviour, 28 on the Manager layer.
- **Peer dependencies, declared and not bundled:** `vue` (`^3.5.0`) and
  `@ixaya/manager-design-tokens` (`^0.1.0`). There are no UI dependencies, and this package contains
  no colour, radius, duration or breakpoint of its own: the tokens are the contract between this
  package and the React sibling, so they live in their own repository and their own release.
- **Guards that fail the build**, not rules that are asked for politely:
  - the token package's contrast gate — every declared colour pair, in both modes;
  - `scripts/check-no-magic-values.mjs` — a colour literal, font stack, shadow, `z-index` or
    duration typed by hand, in the library *and* in the gallery, plus any `var(--mgr-*)` the token
    stylesheet does not define;
  - `scripts/check-gallery-coverage.mjs` — a component on disk with no gallery section, or a
    section with no prop table;
  - `scripts/build-types.mjs` — a build that cannot produce declarations, or declarations that
    point at files that do not ship;
  - `scripts/check-consumer-types.sh` — a packed tarball whose types do not resolve in a clean
    project, or whose props stop rejecting a wrong `variant`.
- **Documentation generated from the same registry the gallery reads**, so it cannot drift
  silently: `docs/api-manager-ui-vue.md` (112 documented props), plus `docs/direccion-de-arte.md`,
  `docs/paridad-react.md` and `docs/pesos.md`.
