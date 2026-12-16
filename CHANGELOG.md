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
- **Types for consumers:** `dist/types/index.d.ts` plus per-component declarations, the prop types
  exported from the package root (`RestError`, `ManagerListResponse`, `TableColumn`, `StateVariant`,
  …), in `strict` mode.
- **Dark mode from the token, never from a per-component hack:** `<html data-theme="dark">`, or the
  attribute on any element to theme one region; with no attribute the OS preference decides.
- **The gallery**, the whole library in one page: every variant, both themes selectable with
  `?theme=light|dark`, a full module screen assembled from the components, the measured contrast
  pairs, and a generated prop table per component — `npm run gallery`.
- **Accessibility as a build property:** one axe test per component, a visible 2 px focus ring on
  every control, tested keyboard paths (arrow keys over table rows, `aria-sort` on sortable
  headers, the ARIA combobox pattern, focus trapped and returned by dialogs, Home/End and wrap in
  the menu), and `prefers-reduced-motion` handled once in the token file (every duration drops to
  1 ms).

### Notes

- **`@ixaya/manager-design-tokens` is a peer dependency (`^0.1.0`), not a dependency.** The tokens
  belong to neither implementation: they are the contract between this package and the React
  sibling, so they live in their own repository and their own release. This package declares no
  colour, radius, duration or breakpoint of its own.
- **`vue` (`^3.5.0`) is the only other peer.** There are no UI dependencies.
- **Guards that fail the build**, not conventions that are asked for politely:
  - the token package's contrast gate (every declared pair, both modes);
  - `scripts/check-no-magic-values.mjs` — a colour literal, font stack, shadow, `z-index` or
    duration typed by hand, in the library *and* in the gallery, plus any `var(--mgr-*)` the token
    stylesheet does not define;
  - `scripts/check-gallery-coverage.mjs` — a component on disk with no gallery section, or a
    section with no prop table;
  - `scripts/build-types.mjs` — a build that cannot produce declarations, or declarations that
    point at files that do not ship;
  - `scripts/check-consumer-types.sh` — a packed tarball whose types do not resolve in a clean
    project, or whose props stop rejecting a wrong `variant`.
- **API contract, art direction, React parity and bundle weight** are written in `docs/` and are
  generated from the same component registry the gallery reads, so they cannot drift silently.
