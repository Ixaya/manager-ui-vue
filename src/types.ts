/**
 * The public vocabulary of the system.
 *
 * These types are the contract the React implementation mirrors: same names,
 * same shapes, same defaults. If a type changes here, docs/api-manager-ui-vue.md
 * and @ixaya/manager-ui-react change with it.
 */

export type ControlSize = 'sm' | 'md' | 'lg';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

/** The four situations the framework gives every screen. */
export type StateVariant = 'empty' | 'loading' | 'error' | 'forbidden';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ComboboxOption {
  value: string | number;
  label: string;
  /** A second line under the label: an email under a name, a code under a company. */
  hint?: string;
  disabled?: boolean;
}

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  key: string;
  direction: SortDirection;
}

export interface TableColumn {
  key: string;
  label: string;
  align?: 'start' | 'end';
  sortable?: boolean;
  /** Rendered right-aligned with tabular digits: money, counts, quantities. */
  numeric?: boolean;
  width?: string;
  /** Shown instead of the raw cell value; receives the row. */
  format?: (row: Record<string, unknown>) => string;
}

export interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  danger?: boolean;
  /** Draws a rule above this item. */
  separatorBefore?: boolean;
}

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface UploadFileState {
  file: File;
  status: 'ready' | 'rejected';
  /** Why it was rejected, in words a person can act on. */
  reason?: string;
}

/* ------------------------------------------------------------ Manager shapes */

/**
 * The REST error envelope the framework ships
 * (`framework/docs/design/05-rest-error-contract`): `status` is binary and must
 * agree with the HTTP class, `message` carries the specific text, and the
 * diagnostics nest under `error`. A 5xx in production is suppressed to
 * `{status: 0, message: 'An unexpected error occurred.'}` and nothing else, so a
 * screen must never depend on `error` being present.
 */
export interface RestError {
  status: 0 | 1;
  message: string;
  httpStatus?: number;
  error?: {
    class?: string;
    heading?: string;
    severity?: string;
    file?: string;
    line?: number;
    errno?: number;
    query?: string;
  } & Record<string, unknown>;
}

/**
 * A list response. The rows key on the wire is the endpoint's decision
 * (`{users: [...], total, filtered}`); the model's generic shape is
 * `data`/`total`/`filtered`, and the host maps one to the other before handing it
 * to a component. `total` ignores the search, `filtered` counts what it matched.
 */
export interface ManagerListResponse<Row = Record<string, unknown>> {
  data: Row[];
  total: number;
  filtered?: number;
}

/**
 * What a module declares for the catalog, in its own `module.json`
 * (the block approved in `t_0233eaeb`):
 *
 *   "catalog": { "icon": { "path": "assets/icon.svg", "bytes": 340 }, "categories": ["content"] }
 *
 * The icon is a path *inside* the module, not markup: the host reads the bytes
 * over the module assets route and hands the SVG text to the card, because an
 * `<img src>` paints the glyph black (currentColor does not cross a document
 * boundary). See `MgrModuleChip`.
 */
export interface ModuleCatalog {
  icon?: {
    path: string;
    /** Size on disk. The registry checks it; the interface never needs it. */
    bytes?: number;
  };
  /** Slugs of the catalog vocabulary. The chip paints the first one it knows. */
  categories?: string[];
}

/** What the modules registry knows about one module (see modules/contract-v1). */
export type ModuleState = 'enabled' | 'disabled' | 'invalid' | 'unchecked';

export interface ModuleManifest {
  /** Key for routes and migrations; identical to the directory name. */
  name: string;
  /** Version of the module contract this module expects. Today `1`. */
  contract: number;
  /** Omitted by a first-party module: it inherits the framework's version. */
  version?: string;
  /** Framework constraint, e.g. `^2.5`. Also inherited by a first-party module. */
  manager?: string;
  title: string;
  description: string;
  license: string;
  requires?: Record<string, string>;
  /** Port name → connection ids the module ships. */
  provides?: Record<string, string[]>;
  tables?: string[];
  /** What the registry says about it, not what the manifest says. */
  state: ModuleState;
  /** Why it is `invalid`: one line the installer can act on. */
  stateDetail?: string;
  /** Permission a person needs to see this module in the admin. */
  permission?: string;
  /** What the module declares for the catalog: its icon and its categories. */
  catalog?: ModuleCatalog;
}

/** One thing a module puts in one of the template's slots. */
export interface ModuleSlotEntry {
  id: string;
  label: string;
  href?: string;
  /** Where the module wants it, lower first. Ties break on the label. */
  order?: number;
  /** Which module contributed it, so the template can say whose it is. */
  module: string;
  badge?: string | number;
  disabled?: boolean;
}

/** What `GET /modules/api/registry` hands the template, reduced to its slots. */
export interface ModuleRegistry {
  slots: Record<string, ModuleSlotEntry[]>;
}

/** The slot names the admin template reserves. Anything else is a module's own. */
export const ADMIN_SLOTS = ['admin.nav.primary', 'admin.nav.secondary', 'admin.content.top', 'admin.content.aside'] as const;

export interface ManagerSession {
  id: string;
  device: string;
  browser?: string;
  os?: string;
  ip?: string;
  location?: string;
  /** ISO 8601. The component formats it; it does not guess the timezone. */
  lastSeen: string;
  /** The session this browser is holding. It is never revocable from the list. */
  current?: boolean;
}
