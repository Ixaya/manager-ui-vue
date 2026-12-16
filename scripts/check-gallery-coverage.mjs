/**
 * Coverage guard: every component that ships must have a section in the gallery, with props.
 *
 * Hand-maintained documentation drifts. This compares the SFCs in `src/components` against
 * `gallery/src/sections.json`, which is what `scripts/report-api.mjs` turns into the API page:
 * a component with no section is a component nobody can look up.
 */
import { readFileSync, readdirSync } from 'node:fs';

const sections = JSON.parse(readFileSync('gallery/src/sections.json', 'utf8'));
const items = sections.groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.id })));
const documented = new Map(
  items
    .flatMap((item) => item.title.split(' / ').map((name) => [name.trim(), item]))
    .filter(([name]) => /^Mgr[A-Z]/.test(name)),
);

const components = readdirSync('src/components')
  .filter((file) => file.endsWith('.vue'))
  .map((file) => file.replace('.vue', ''));

const undocumented = components.filter((name) => !documented.has(name));
const withProps = [...documented.values()].filter((item) => Array.isArray(item.props) && item.props.length > 0);
const withoutProps = [...documented.values()].filter((item) => !Array.isArray(item.props) || item.props.length === 0);
const ghosts = [...documented.keys()].filter((name) => !components.includes(name));

console.log(`components on disk: ${components.length}`);
console.log(`documented sections: ${documented.size} (${withProps.length} with a prop table)`);
if (undocumented.length) console.log(`MISSING section: ${undocumented.join(', ')}`);
if (withoutProps.length) console.log(`section without props table: ${withoutProps.map((i) => i.title).join(', ')}`);
if (ghosts.length) console.log(`documented but not on disk: ${ghosts.join(', ')}`);

if (undocumented.length || withoutProps.length || ghosts.length) process.exit(1);
console.log('coverage: every component has a section with its prop table.');
