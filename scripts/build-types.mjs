/**
 * Emit the declaration files the package advertises.
 *
 * `package.json` points at `./dist/types/index.d.ts`, so the build has to produce it.
 * Two steps are needed:
 *
 *   1. `vue-tsc --emitDeclarationOnly` writes one declaration per SFC (`MgrButton.vue.d.ts`)
 *      that imports its siblings through `./MgrButton.vue`. Those files do not ship, so a
 *      consumer would resolve nothing.
 *   2. Rename `X.vue.d.ts` to `X.d.ts` and drop the `.vue` extension from every specifier,
 *      so `./components/MgrButton.vue` resolves to the emitted `./components/MgrButton.d.ts`
 *      sitting next to it, which is what ships.
 *
 * A build that cannot produce the types fails here instead of shipping an empty promise.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = resolve(root, 'dist/types');

rmSync(outDir, { recursive: true, force: true });

const tsc = spawnSync(resolve(root, 'node_modules/.bin/vue-tsc'), ['-p', 'tsconfig.types.json'], {
  cwd: root,
  encoding: 'utf8',
});

if (tsc.status !== 0) {
  process.stderr.write(tsc.stdout ?? '');
  process.stderr.write(tsc.stderr ?? '');
  console.error('build-types: vue-tsc refused to emit declarations.');
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const files = walk(outDir).filter((path) => path.endsWith('.d.ts'));
let renamed = 0;
let rewritten = 0;

for (const file of files) {
  if (file.endsWith('.vue.d.ts')) {
    const target = file.slice(0, -'.vue.d.ts'.length) + '.d.ts';
    renameSync(file, target);
    renamed += 1;
  }
}

for (const file of walk(outDir).filter((path) => path.endsWith('.d.ts'))) {
  const before = readFileSync(file, 'utf8');
  const after = before.replace(/(from\s+['"][^'"]+?)\.vue(['"])/g, '$1$2');
  if (after !== before) {
    writeFileSync(file, after);
    rewritten += 1;
  }
}

const entry = join(outDir, 'index.d.ts');
if (!existsSync(entry)) {
  console.error('build-types: dist/types/index.d.ts was not produced.');
  process.exit(1);
}

const dangling = walk(outDir)
  .filter((path) => path.endsWith('.d.ts'))
  .flatMap((path) =>
    [...readFileSync(path, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)]
      .map((match) => resolve(path, '..', match[1]))
      .filter((target) => !existsSync(`${target}.d.ts`) && !existsSync(`${target}.d.ts`)),
  );

if (dangling.length > 0) {
  console.error(`build-types: ${dangling.length} declaration import(s) resolve to nothing:`);
  for (const target of dangling.slice(0, 5)) console.error(`  ${target}`);
  process.exit(1);
}

console.log(
  `build-types: ${renamed} SFC declaration(s) renamed, ${rewritten} file(s) rewritten, entry dist/types/index.d.ts present, no dangling imports.`,
);
