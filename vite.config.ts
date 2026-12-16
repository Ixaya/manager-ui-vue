import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve, basename } from 'node:path';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));

/**
 * One library build, one entry per component.
 *
 * Every component is its own entry so the build can report what each one costs
 * (a consumer that only needs a table should not ship a combobox), and so the
 * numbers in docs/pesos.md come from the artefact that ships, not from a guess.
 */
const components = readdirSync(resolve(here, 'src/components'))
  .filter((file: string) => file.endsWith('.vue'))
  .map((file: string) => basename(file, '.vue'));

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // The tests mount small wrapper components with in-template markup, which
      // needs the compiler. The library build externalises `vue`, so this alias
      // never reaches the shipped bundle.
      vue: 'vue/dist/vue.esm-bundler.js',
    },
  },
  build: {
    target: 'es2020',
    cssTarget: 'chrome110',
    sourcemap: true,
    lib: {
      entry: {
        index: resolve(here, 'src/index.ts'),
        ...Object.fromEntries(
          components.map((name: string) => [`components/${name}`, resolve(here, `src/components/${name}.vue`)]),
        ),
      },
      formats: ['es'],
      cssFileName: 'ixaya-ui',
    },
    rollupOptions: {
      external: ['vue', /^@ixaya\/manager-design-tokens/],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    restoreMocks: true,
  },
});
