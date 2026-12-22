/**
 * The two pieces of a module chip that are not styling: the two letters that
 * stand in for an icon, and the pass that turns an SVG document into markup that
 * is safe to put in the page.
 *
 * The SVG comes from the module, and a module can be written by anyone: it is
 * served by the app but it is still untrusted content, and inlining it is
 * executing it. So the sanitiser is an allowlist, not a blacklist — an element or
 * an attribute that is not on the list below never reaches the DOM, whatever it
 * is called. `scripts/auditar.py` in the icon-system delivery applies the same
 * list to the ten first-party files.
 *
 * A `<img src="…/icon.svg">` is the other way to paint the glyph, and it is the
 * wrong one: `currentColor` does not cross a document boundary, so an <img> paints
 * the glyph black even inside a teal chip.
 */

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

/** Shapes only. No `text`, `image`, `use`, `style`, `filter`, `script`, `foreignObject`. */
const ELEMENTS = ['svg', 'g', 'path', 'rect', 'circle'] as const;

/**
 * Geometry and paint, with the case each one needs to keep: `viewBox` is not
 * `viewbox` in an SVG document, and the browser ignores the latter.
 */
const ATTRIBUTES: Record<string, string> = Object.fromEntries(
  [
    'viewBox',
    'fill',
    'stroke',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
    'stroke-miterlimit',
    'fill-rule',
    'clip-rule',
    'opacity',
    'transform',
    'd',
    'points',
    'x',
    'y',
    'width',
    'height',
    'rx',
    'ry',
    'cx',
    'cy',
    'r',
  ].map((name) => [name.toLowerCase(), name]),
);

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function allowed(element: Element): boolean {
  // A file may or may not declare the SVG namespace. Both are fine — the markup is
  // rebuilt and parsed as SVG by the page either way — but an element from another
  // namespace (an XHTML node smuggled inside a shape) is not.
  const namespace = element.namespaceURI;
  if (namespace !== null && namespace !== SVG_NAMESPACE) return false;
  return (ELEMENTS as readonly string[]).includes(element.localName.toLowerCase());
}

function serializeAttributes(element: Element): string {
  const attributes: string[] = [];
  for (const attribute of Array.from(element.attributes)) {
    const canonical = ATTRIBUTES[attribute.name.toLowerCase()];
    if (!canonical) continue;
    attributes.push(`${canonical}="${escapeAttribute(attribute.value)}"`);
  }
  return attributes.join(' ');
}

function serialize(element: Element): string {
  const name = element.localName.toLowerCase();
  const attributes = serializeAttributes(element);
  const children = Array.from(element.children)
    .filter(allowed)
    .map(serialize)
    .join('');
  return `<${name}${attributes ? ` ${attributes}` : ''}>${children}</${name}>`;
}

/**
 * Reads an SVG document and returns markup with only the allowed elements and
 * attributes, or `''` when there is nothing drawable left.
 *
 * "Drawable" is a shape, not a container: a `<g>` only paints through its
 * children, so `<svg><g></g></svg>` and the sprite pattern
 * `<svg><g><use href="#c"/></g></svg>` have nothing to paint once `<use>` is
 * dropped, and returning them would leave the chip with an empty box instead of
 * falling back to the initials.
 *
 * Parsing happens in a `DOMParser` document, which never runs scripts, and the
 * output is rebuilt from scratch: the original string is never copied into the
 * page, so `<script>`, `on*`, `href`, `style` and `foreignObject` cannot survive
 * even as text.
 */
export function sanitizeIcon(source: string | null | undefined): string {
  if (!source || typeof source !== 'string') return '';
  if (typeof DOMParser === 'undefined') return '';

  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  if (parsed.getElementsByTagName('parsererror').length > 0) return '';

  const root = parsed.documentElement;
  if (!root || !allowed(root) || root.localName.toLowerCase() !== 'svg') return '';

  const shapes = Array.from(root.children)
    .filter(allowed)
    .map(serialize)
    .join('');
  if (shapes === '') return '';
  // Attribute values are escaped, so this can only match an element of ours.
  if (!/<(?:path|rect|circle)[\s/>]/.test(shapes)) return '';

  const attributes = serializeAttributes(root);
  return `<svg${attributes ? ` ${attributes}` : ''}>${shapes}</svg>`;
}

/**
 * Two letters for a module slug: the initial of the first two segments
 * (`content_wiki` → `CW`), or the first two letters of a single word
 * (`passkeys` → `PA`). A slug is ASCII and is never translated, so the letters
 * are not either; a name with no letters at all still leaves the box occupied.
 */
export function moduleInitials(name: string | null | undefined): string {
  const segments = String(name ?? '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (segments.length === 0) return '?';
  const letters = segments.length > 1 ? segments[0][0] + segments[1][0] : segments[0].slice(0, 2);
  return letters.toUpperCase();
}

/** The five categories of the catalog, in the order the design fixes them. */
export const CATALOG_CATEGORIES = ['content', 'identity', 'security', 'operations', 'platform'] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

/**
 * The first *known* category of a module. An unknown slug is not mapped to a
 * near one: the chip paints the absence instead (surface + hairline), which is
 * what `unknown` means.
 */
export function firstKnownCategory(
  category: string | readonly string[] | null | undefined,
): CatalogCategory | 'unknown' {
  const declared = Array.isArray(category) ? category : category ? [category as string] : [];
  for (const slug of declared) {
    const normalized = String(slug).trim().toLowerCase();
    if ((CATALOG_CATEGORIES as readonly string[]).includes(normalized)) return normalized as CatalogCategory;
  }
  return 'unknown';
}
