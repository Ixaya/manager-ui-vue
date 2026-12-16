/**
 * No-magic-values gate.
 *
 * The promise of the design system is that a component cannot step outside the
 * tokens. This script is what makes that promise checkable instead of aspirational:
 * it reads the CSS of every component and fails on a colour, a font stack, a
 * shadow, a z-index or a duration that was typed by hand.
 *
 * It also checks that every declaration is well formed — an unbalanced
 * `var(--mgr-colour-text) ` is the kind of typo that ships a blank screen and
 * nobody notices because the fallback was "no colour".
 *
 *   node scripts/check-no-magic-values.mjs
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The library and the gallery that documents it: a colour typed by hand in the
// documentation is the same mistake as one typed in a component.
const UI = [path.join(ROOT, 'src'), path.join(ROOT, 'gallery/src')];

const files = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.name.endsWith('.css') || entry.name.endsWith('.vue') || entry.name.endsWith('.ts')) files.push(absolute);
  }
}
for (const directory of UI) walk(directory);

/** For a .vue file, only the <style> blocks are CSS; for a .css file, all of it. */
function cssOf(file, source) {
  if (file.endsWith('.css')) return source;
  if (file.endsWith('.vue')) {
    return [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join('\n');
  }
  return '';
}

const RULES = [
  {
    name: 'colour literal',
    // #abc, #aabbcc, #aabbccdd — and the functional notations that hide the same thing.
    pattern: /(?<![\w-])(#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\([^)]*\))/g,
    why: 'a colour is a token or it does not exist',
  },
  {
    name: 'font stack',
    pattern: /font-family:\s*([^;{}]*)/g,
    value: (match) => match[1].trim(),
    why: 'the family comes from --mgr-font-family-*',
    accepts: (value) => value.startsWith('var('),
  },
  {
    name: 'shadow literal',
    pattern: /box-shadow:\s*([^;{}]*)/g,
    value: (match) => match[1].trim(),
    why: 'elevation comes from --mgr-shadow-*',
    accepts: (value) => value.startsWith('var(--mgr-shadow-') || value === 'none',
  },
  {
    name: 'z-index literal',
    pattern: /z-index:\s*\d+/g,
    why: 'stacking comes from --mgr-z-*',
  },
  {
    name: 'duration literal',
    pattern: /(?<![\w-])\d+m?s\b/g,
    why: 'a duration comes from --mgr-duration-*',
  },
];

const problems = [];
let checked = 0;
let allowCount = 0;

/** The token stylesheet, so a mistyped custom property can be caught too. */
let tokensCss = null;
try {
  const resolved = createRequire(import.meta.url).resolve('@ixaya/manager-design-tokens/css');
  if (existsSync(resolved)) tokensCss = readFileSync(resolved, 'utf8');
} catch {
  tokensCss = null;
}

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const relative = path.relative(ROOT, file);
  const css = cssOf(file, source);

  if (css) {
    checked += 1;

    // Balance: every ( { has its pair. A missing ) in a var() silently renders nothing.
    for (const [open, close, label] of [
      ['(', ')', 'parenthesis'],
      ['{', '}', 'brace'],
    ]) {
      let depth = 0;
      let line = 1;
      for (const character of css) {
        if (character === '\n') line += 1;
        if (character === open) depth += 1;
        if (character === close) depth -= 1;
        if (depth < 0) {
          problems.push(`${relative}:${line}: closing ${label} with nothing open`);
          depth = 0;
        }
      }
      if (depth !== 0) problems.push(`${relative}: ${depth} unclosed ${label}(s) at the end of the stylesheet`);
    }

    for (const rule of RULES) {
      for (const match of css.matchAll(rule.pattern)) {
        if (rule.accepts && rule.accepts(rule.value ? rule.value(match) : match[0])) continue;
        const index = match.index ?? 0;
        const lineStart = css.lastIndexOf('\n', index) + 1;
        const lineEnd = css.indexOf('\n', index);
        const declaration = css.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
        if (/mgr-allow/.test(declaration)) {
          allowCount += 1;
          continue;
        }
        // A zero duration or a zero offset is not a magic number: it is "none".
        if (/^\s*0(\.0+)?m?s\b/.test(match[0]) || /transition[^:]*:\s*none/.test(declaration)) continue;
        const lineNumber = css.slice(0, index).split('\n').length;
        problems.push(`${relative}:${lineNumber}: ${rule.name} "${match[0].trim()}" — ${rule.why}`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error('no-magic-values: %d problem(s) in %d stylesheets', problems.length, checked);
  for (const problem of problems) console.error('  ' + problem);
  process.exit(1);
}

/**
 * Phase two: every `var(--mgr-*)` a component reads has to exist in the token
 * stylesheet. A mistyped variable is silent — the declaration is dropped and the
 * control falls back to a browser default, which is how a 120 px chevron ships.
 */
const unknown = new Set();
let defined = 0;

if (tokensCss) {
  const declared = new Set([...tokensCss.matchAll(/(--mgr-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
  defined = declared.size;
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const css = cssOf(file, source);
    if (!css) continue;
    for (const match of css.matchAll(/var\(\s*(--mgr-[a-z0-9-]+)/g)) {
      if (!declared.has(match[1])) unknown.add(`${path.relative(ROOT, file)} → ${match[1]}`);
    }
  }
}

if (unknown.size > 0) {
  console.error(`no-magic-values: ${unknown.size} reference(s) to a variable the tokens do not define:`);
  for (const entry of unknown) console.error('  ' + entry);
  process.exit(1);
}

/**
 * Phase three: a class the templates type but no stylesheet defines.
 *
 * This is how a rename goes wrong quietly: the classes on the markup change, the
 * shared stylesheet does not, and the page still "looks fine" except for the
 * screen-reader-only text that is suddenly on screen.
 */
const definedClasses = new Set();
for (const file of files) {
  for (const match of cssOf(file, readFileSync(file, 'utf8')).matchAll(/\.([a-zA-Z][a-zA-Z0-9_-]*)/g)) {
    definedClasses.add(match[1]);
  }
}

const undefinedClasses = new Set();
for (const file of files) {
  if (!file.endsWith('.vue')) continue;
  const markup = readFileSync(file, 'utf8').split('<style')[0] ?? '';
  for (const match of markup.matchAll(/class="([^"]*)"/g)) {
    for (const token of match[1].split(/\s+/)) {
      if (!token || !token.startsWith('mgr-')) continue;
      if (/[${}()]/.test(token)) continue; // built at runtime, checked by the browser pass
      if (!definedClasses.has(token)) undefinedClasses.add(`${path.relative(ROOT, file)} → .${token}`);
    }
  }
}

if (undefinedClasses.size > 0) {
  console.error(`no-magic-values: ${undefinedClasses.size} class(es) used in markup but defined nowhere:`);
  for (const entry of undefinedClasses) console.error('  ' + entry);
  process.exit(1);
}

console.log(
  `no-magic-values: ${checked} stylesheets clean — no colour, font stack, shadow, z-index or duration outside the tokens` +
    (tokensCss ? `; ${defined} token variables define every var(--mgr-*) in use` : '; token stylesheet not found, variable check skipped') +
    `; ${definedClasses.size} class names defined, none of the typed ones missing` +
    (allowCount > 0 ? ` (${allowCount} declaration(s) marked mgr-allow)` : ''),
);
